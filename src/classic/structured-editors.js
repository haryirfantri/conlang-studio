'use strict';

const ruleFields=[
 ['name','Rule name'],['target','Target phonemes'],['replacement','Replacement'],
 ['left','Left context'],['right','Right context'],['enabled','Enabled','checkbox']
];
const classFields=[['name','Class name'],['members','Phoneme units']];
const historySourceFields=[['word','Spelling'],['ipa','Phoneme units'],['meaning','Gloss']];
const variantFields=[
 ['name','Variant name'],['text','Written form'],['phonetic','Phoneme units'],
 ['left','Left context'],['right','Right context'],['features','Required features','features']
];
const paradigmFields=[
 ['label','Form label'],['prefixes','Prefixes','affixes','prefix'],
 ['suffixes','Suffixes','affixes','suffix'],['features','Features','features']
];

function editorRows(id,label,fields,rows,limit){
 return `<section class="ordered-editor section-gap" id="${id}" data-limit="${limit}" data-ordered-group>
  <div class="card-head"><h3>${esc(label)}</h3><button type="button" data-editor-add="${id}">＋ Add row</button></div>
  ${orderedLookup('rows')}
  <div class="ordered-rows">${rows.map(row=>editorRow(fields,row)).join('')}</div>
 </section>`;
}
function affixSlot(type,value=''){
 const choices=(lang().studio?.bank||[]).filter(m=>m.type===type);
 return `<div class="row editor-affix-slot"><select data-affix-id aria-label="${esc(type)}">
  <option value="">Choose ${esc(type)}…</option>${choices.map(m=>`<option value="${esc(m.id)}" ${m.id===value?'selected':''}>${esc(m.text)} · ${esc(m.meaning)}</option>`).join('')}
  ${value&&!choices.some(m=>m.id===value)?`<option value="${esc(value)}" selected>Unavailable ${esc(type)}</option>`:''}
  </select><button type="button" data-affix-remove aria-label="Remove ${esc(type)}">×</button></div>`;
}
function editorRow(fields,row={}){
 return `<fieldset class="ordered-row" data-ordered-item data-row-id="${esc(row.id||uid())}">
  <legend>${esc(row.name||row.label||'New row')}</legend><div class="fields">
  ${fields.map(([key,label,type,affix])=>{
   if(type==='affixes')return `<div data-editor-field="${key}" class="full"><div class="label">${label} · in order</div>
    <div class="affix-slots">${(row[key]||[]).map(id=>affixSlot(affix,id)).join('')}</div>
    <button type="button" data-affix-add="${affix}">＋ Add ${affix}</button></div>`;
   const value=type==='features'?Object.entries(row[key]||{}).map(([k,v])=>k+'='+v).join('; '):row[key]||'';
   return type==='checkbox'
    ?`<label class="row"><input type="checkbox" class="list-check" data-editor-field="${key}" ${row[key]!==false?'checked':''}> ${label}</label>`
    :`<label>${label}<input data-editor-field="${key}" value="${esc(value)}"></label>`;
  }).join('')}</div>
  <div class="row spaced"><button type="button" data-row-move="up">Move up</button><button type="button" data-row-move="down">Move down</button><button type="button" data-row-remove>Remove row</button></div>
 </fieldset>`;
}
function readEditorRows(id,fields){
 return [...$(id).querySelectorAll('.ordered-row')].map(row=>{
  const values={id:row.dataset.rowId};
  for(const [key,,type] of fields){
   const input=row.querySelector('[data-editor-field="'+key+'"]');
   if(type==='affixes'){
    values[key]=[...input.querySelectorAll('[data-affix-id]')].map(el=>el.value);
    if(values[key].some(value=>!value))throw Error('Choose a morpheme for each affix slot or remove the empty slot.');
   }else if(type==='checkbox')values[key]=input.checked;
   else values[key]=type==='features'?LinguisticsCore.features(input.value):type==='literal'?input.value:input.value.trim();
  }
  return values;
 });
}
function setEditorRows(id,fields,rows){
 const editor=$(id);
 editor.querySelector('.ordered-rows').innerHTML=rows.map(row=>editorRow(fields,row)).join('');
 editor.dataset.baseline=JSON.stringify(editorValues(editor));
 refreshOrderedLookup(editor.querySelector('[data-ordered-lookup]'));
}
function editorValues(editor){
 return [...editor.querySelectorAll('.ordered-row')].map(row=>[row.dataset.rowId,...[...row.querySelectorAll('input,select')].map(el=>el.type==='checkbox'?el.checked:el.value)]);
}
function editorChanged(id){
 const editor=$(id);
 return editor&&JSON.stringify(editorValues(editor))!==editor.dataset.baseline;
}
function rememberEditor(id){
 const editor=$(id);
 editor.dataset.baseline=JSON.stringify(editorValues(editor));
}
function ruleEditor(id,label,rows,type){
 return editorRows(id,label,type==='ban'?ruleFields.filter(([key])=>key!=='replacement'):ruleFields,rows,100);
}
function readRuleEditor(id,type,p){
 const fields=type==='ban'?ruleFields.filter(([key])=>key!=='replacement'):ruleFields;
 return readEditorRows(id,fields).map(row=>{
  const rule={...row,type,replacement:row.replacement||''};
  LinguisticsCore.compileRule(rule,p);
  return rule;
 });
}
document.addEventListener('click',e=>{
 const button=e.target.closest('button'),editor=button?.closest('.ordered-editor');
 if(!editor)return;
 const row=button.closest('.ordered-row'),list=editor.querySelector('.ordered-rows');
 if(button.dataset.editorAdd){
  if(list.children.length>=Number(editor.dataset.limit)){toast('This editor has reached its row limit.');return;}
  const fields={contextBans:ruleFields.filter(([key])=>key!=='replacement'),contextChanges:ruleFields,historyRules:ruleFields,phonemeClasses:classFields,historySource:historySourceFields,allomorphRows:variantFields,paradigmRows:paradigmFields,spellingRules:spellingRuleFields}[editor.id];
  list.insertAdjacentHTML('beforeend',editorRow(fields));
  list.lastElementChild.querySelector('input')?.focus();
 }
 if(button.hasAttribute('data-row-remove'))row.remove();
 if(button.dataset.rowMove==='up'&&row.previousElementSibling){row.previousElementSibling.before(row);button.focus();}
 if(button.dataset.rowMove==='down'&&row.nextElementSibling){row.nextElementSibling.after(row);button.focus();}
 if(button.dataset.affixAdd){
  const slots=button.previousElementSibling;
  slots.insertAdjacentHTML('beforeend',affixSlot(button.dataset.affixAdd));
  slots.lastElementChild.querySelector('select').focus();
 }
 if(button.hasAttribute('data-affix-remove'))button.closest('.editor-affix-slot').remove();
 refreshOrderedLookup(editor.querySelector('[data-ordered-lookup]'));
});
