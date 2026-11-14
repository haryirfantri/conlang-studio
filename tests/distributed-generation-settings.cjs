const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const M=require('../dist/morphology.js');
let language={id:'owner',lab:M.defaults({consonants:'p t',vowels:'a',min:1,max:2,patterns:'CV CVC V'})},writes=0;
language.lab.inventory.T.push({sound:'˥',text:'˥'});M.complete(language.lab);
const fields=[],error={hidden:true,focus(){this.focused=true}},button={disabled:false};
const form={querySelectorAll(){return fields},querySelector(selector){return selector==='[data-frequency-error]'?error:button}};
const context={state:{languages:[]},esc:String,Morphology:M,SoundSystem:{upgrade:l=>l},lang:()=>language,clone:M.copy,document:{addEventListener(){}},$:id=>id==='weightsForm'?form:null,inventoryRoles:{C:'Onset',V:'Nucleus',K:'Coda',T:'Tone'},console,toast(){},async updateLanguage(change){const next=M.copy(language);change(next);language=next;writes++}};
vm.createContext(context);vm.runInContext(fs.readFileSync('src/classic/lab.js','utf8'),context);
const before=M.copy(language.lab),replay=M.generate(before,{count:4,seed:'preserve-engine'});
const onset=context.phonologyFrequencyPanel('1C');assert(onset.includes('C Formation|MI|mono'));assert(onset.includes('1C|MI|mono'));assert(!onset.includes('1K|MI|mono'));
assert(context.phonologyFrequencyPanel(null).includes('SF|mono'));
assert(context.phonologyFrequencyPanel('T').includes('T|MI|mono'));
assert.deepEqual(language.lab,before,'rendering does not mutate configuration');assert.deepEqual(M.generate(language.lab,{count:4,seed:'preserve-engine'}),replay);
(async()=>{
 const input={value:'4',defaultValue:'10',dataset:{weight:'1C|MI|mono',row:'0'}};fields.push(input);context.bindFrequencySave();await form.onsubmit({preventDefault(){},submitter:button});assert.equal(writes,1);assert.equal(language.lab.rules['1C|MI|mono'][0].weight,4);assert.deepEqual(language.lab.rules.MF,before.rules.MF);assert.equal(input.defaultValue,'4');
 input.value='11';await form.onsubmit({preventDefault(){},submitter:button});assert.equal(writes,1);assert.equal(error.hidden,false);
 input.value='5';context.bindFrequencySave();language.lab.rules['1C|MI|mono'][0].weight=7;await form.onsubmit({preventDefault(){},submitter:button});assert.equal(writes,1,'stale editor must not overwrite newer settings');assert.match(error.textContent,/configuration changed/);
 console.log('PASS local role table boundaries, rendering immutability, seeded replay, targeted saves, range validation and stale-editor rejection');
})().catch(e=>{console.error(e);process.exitCode=1});
