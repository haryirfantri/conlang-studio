const assert=require('node:assert/strict');
const Orthography=require('../dist/orthography-core.js');
const Linguistics=require('../dist/linguistics-core.js');

const cfg={inventory:{
 '1C':[{sound:'p',text:'p'},{sound:'k',text:'k'},{sound:'t͡ʃ',text:'ch'}],
 '1K':[{sound:'p',text:'b'}],
 '1V':[{sound:'i',text:'i'},{sound:'u',text:'u'},{sound:'ã',text:'an'}],
 '2V':[{sound:'iu',text:'y'}],
 T:[{sound:'˥',text:'¹'}],
}};
Linguistics.setEntry(cfg,cfg.inventory['2V'][0],['i','u']);
const p=Linguistics.ensure(cfg);
p.phonemes=p.phonemes.filter(unit=>unit.symbol!=='iu');
p.classes.push({name:'Front',members:[Linguistics.id('i')]});
const before=structuredClone(cfg);
const rule=(id,target,spelling,context={})=>({id,name:id,target,spelling,left:'',right:'',enabled:true,...context});
const rules=[rule('Palatal spelling','k','c',{right:'[Front]'}),rule('Initial spelling','k','q',{left:'#'}),rule('Delete final u','u','',{right:'#'})];
const outputs=Orthography.preview('ki\nku\nt͡ʃ ã ˥\np i\nqi\niu',cfg,rules);
assert.deepEqual(outputs.map(row=>row.spelling),['ci','q','chan¹',null,undefined,'i']);
assert.equal(outputs[0].steps[0].via,'Palatal spelling');
assert.deepEqual(outputs[3].steps[0].choices,['p','b']);
assert.match(outputs[4].issue,/Cannot segment/);
assert.deepEqual(cfg,before,'preview leaves the source sound system intact');
assert.equal(Orthography.preview('iu',cfg)[0].spelling,'y');
assert.equal(Orthography.preview('ki',cfg,[rule('Write i','k','i'),rule('Change IPA i','i','X')])[0].spelling,'iX');
assert.equal(Orthography.preview('k',cfg,[rule('Inactive','k','x',{enabled:false})])[0].spelling,'k');
const toneRule=rule('Tone spelling','˥','H');
assert.equal(Orthography.preview('i ˥',cfg,[toneRule])[0].spelling,'iH');
assert.throws(()=>Orthography.compile([rule('Invalid','[Unknown]','x')],p),/Unknown sound class/);
assert.throws(()=>Orthography.compile([rule('Invalid','#','x')],p),/orthography target/);
const ambiguous=structuredClone(cfg);
Linguistics.register(ambiguous.phonology,'iu');
assert.match(Orthography.preview('iu',ambiguous)[0].issue,/Ambiguous segmentation/);
assert.equal(Orthography.preview('i u',ambiguous)[0].spelling,'y');
console.log('Orthography: ordered original-IPA context, boundaries, deletion, tones, Unicode, conflicts, ambiguous input and preview immutability passed.');
