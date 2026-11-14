'use strict';

function componentSlot(bank,value=''){
 const choices=bank.map(m=>({id:m.id,label:m.text,detail:'/'+m.phonetic+'/ · '+m.meaning}));
 return `<div class="row composition-slot">
  ${entryPicker({id:'component-'+uid(),label:'Morpheme component',empty:'No morpheme selected',
   clear:'Clear component',choices,value,field:'data-component'})}
  <button type="button" data-comp-action="remove-component" aria-label="Remove component">×</button>
 </div>`;
}
function analysisFields(bank,analysis={components:[],altered:false,note:''}){
 return `<div class="composition-components">${(analysis.components.length?analysis.components:['']).map(id=>componentSlot(bank,id)).join('')}</div>
 <button type="button" data-comp-action="add-component">＋ Add component</button>
 <label class="row spaced"><input type="checkbox" class="list-check" data-comp-altered ${analysis.altered?'checked':''}> This form has a grammatical or phonological alteration</label>
 <label>Analysis notes<input data-comp-note maxlength="2000" value="${esc(analysis.note)}" placeholder="e.g. doubled l"></label>`;
}
function analysisEditor(bank,analysis){
 return `<fieldset class="ordered-row composition-analysis"><legend>Analysis</legend>${analysisFields(bank,analysis)}
 <button type="button" class="spaced" data-comp-action="remove-analysis">Remove analysis</button></fieldset>`;
}
function analysisList(bank,analyses){
 return `<div class="composition-analyses">${analyses.map(a=>analysisEditor(bank,a)).join('')}</div>
 <button type="button" class="spaced" data-comp-action="add-analysis">＋ Add analysis</button>`;
}
function formEditor(bank,form={id:uid(),text:'',ipa:'',label:'',analyses:[],review:false}){
 return `<fieldset class="ordered-row composition-form" data-form-id="${esc(form.id)}"><legend>${esc(form.label||'Additional form')}</legend>
 <div class="fields"><label>Written form<input data-comp-text maxlength="200" value="${esc(form.text)}"></label>
 <label>Pronunciation<input data-comp-ipa maxlength="200" value="${esc(form.ipa)}"></label>
 <label>Form label<input data-comp-label maxlength="200" value="${esc(form.label)}" placeholder="e.g. plural"></label></div>
 ${form.review?'<p class="hint">This form needs morphological review.</p>':''}
 ${analysisList(bank,form.analyses)}
 <button type="button" class="spaced" data-comp-action="remove-form">Remove additional form</button></fieldset>`;
}
function mountComposition(data,word){
 const bank=lang().studio?.bank||[];
 $('wordComposition')?.remove();
 const current=data||Composition.empty();
 $('wordCompositionSlot').insertAdjacentHTML('beforeend',`<details id="wordComposition" class="lexical-section"
  ${current.review||current.forms.some(f=>f.review)?'open':''}>
  <summary>Morphological composition${current.analyses.length||current.forms.length?` · ${current.analyses.length} analyses · ${current.forms.length} additional forms`: ''}${current.review||current.forms.some(f=>f.review)?' · needs review':''}</summary>
  <p class="hint">Record the bank morphemes in order. Add a separate analysis for each alternative. An unchanged headword with one sole morpheme is removed with that morpheme.</p>
  ${word?.morphemeId&&!current.analyses.length?`<p class="hint">This word has a bank link. Add an analysis to say how the linked morpheme is used.</p>`:''}
  ${current.review&&current.analyses.length?'<label class="row"><input id="compositionReviewed" type="checkbox" class="list-check"> Mark the headword analysis as reviewed on save</label>':''}
  <section id="headComposition">${analysisList(bank,current.analyses)}</section>
  <h3 class="spaced">Additional forms</h3>
  <div id="compositionForms">${current.forms.map(form=>formEditor(bank,form)).join('')}</div>
  <button type="button" class="spaced" data-comp-action="add-form">＋ Add form</button>
  ${current.history.length?`<details class="spaced"><summary>Previous analyses (${current.history.length})</summary>
   <ul>${current.history.map(entry=>`<li>${esc(entry.text)} · ${esc(entry.components.map(m=>m.text).join(' + '))} · ${esc(entry.reason)}${entry.note?' · '+esc(entry.note):''}</li>`).join('')}</ul>
  </details>`:''}
 </details>`);
 $('wordComposition').initialForm={text:$('word').value,ipa:$('ipa').value};
 $('wordComposition').compositionHistory=current.history;
 $('wordComposition').compositionReview=current.review;
 $('wordComposition').formReviews=new Set(current.forms.filter(f=>f.review).map(f=>f.id));
}
function readAnalysis(box){
 return {components:[...box.querySelectorAll('[data-component]')].map(input=>input.value),
  altered:box.querySelector('[data-comp-altered]').checked,note:box.querySelector('[data-comp-note]').value.trim()};
}
function readComposition(word){
 const editor=$('wordComposition');
 const readAnalyses=box=>[...box.querySelectorAll('.composition-analysis')].map(readAnalysis);
 const analyses=readAnalyses($('headComposition'));
 const forms=[...$('compositionForms').children].map(form=>{
  const id=form.dataset.formId,analyses=readAnalyses(form);
  return {id,text:form.querySelector('[data-comp-text]').value.trim(),ipa:form.querySelector('[data-comp-ipa]').value.trim(),
   label:form.querySelector('[data-comp-label]').value.trim(),analyses,review:editor.formReviews.has(id)&&!analyses.length};
 });
 const initial=editor.initialForm;
 const changed=initial.text.trim()!==word.word||initial.ipa.trim()!==word.ipa;
 const composition={analyses,forms,history:editor.compositionHistory,review:(changed&&analyses.length>0)||(editor.compositionReview&&($("compositionReviewed")?!$("compositionReviewed").checked:!analyses.length))};
 if(!analyses.length&&!forms.length&&!composition.history.length&&!composition.review)return undefined;
 Composition.validateRecord({...word,composition},lang().studio?.bank||[]);
 return composition;
}

const bulkDependencyOptions=[
 ['review','Keep for review'],
 ['independent','Keep as independent and clear the bank link'],
 ['alternative','Retire affected analysis and keep the alternative'],
 ['remove-form','Remove this additional form'],
 ['remove-word','Remove the lexeme too']
];

function bulkDependencyMarkup(){
 return `<section class="dependency-bulk" aria-labelledby="dependencyBulkTitle">
  <h4 id="dependencyBulkTitle">Bulk decisions</h4>
  <p class="hint">Apply a decision to selected rows or to every eligible row in this preview. Individual decisions can still be edited before removal.</p>
  ${workflowSelect('Decision to apply','bulkDependencyAction',bulkDependencyOptions,'review')}
  <label class="row spaced"><input type="checkbox" class="list-check" id="selectAllDependencies"> Select all decision rows</label>
  <div class="row spaced">
   <button type="button" id="applySelectedDependencies">Apply to selected</button>
   <button type="button" id="applyAllDependencies">Apply to all eligible</button>
  </div>
  <p class="hint spaced" id="bulkDependencyCount" role="status"></p>
  <p class="hint" id="bulkDependencyWarning" hidden></p>
 </section>`;
}
function bindBulkDependencies(dialog,refreshImpact){
 const action=$('bulkDependencyAction');
 if(!action)return;
 const rows=[...dialog.querySelectorAll('[data-comp-decision]')].map(field=>({
  field,check:field.closest('.composition-dependency').querySelector('[data-dependency-select]')
 }));
 const master=$('selectAllDependencies'),selectedButton=$('applySelectedDependencies'),allButton=$('applyAllDependencies');
 const eligible=({field})=>[...field.options].some(option=>option.value===action.value);
 const update=(message='')=>{
  const selected=rows.filter(row=>row.check.checked),available=rows.filter(eligible),eligibleSelected=selected.filter(eligible);
  master.checked=selected.length===rows.length;
  master.indeterminate=selected.length>0&&selected.length<rows.length;
  selectedButton.disabled=!eligibleSelected.length;
  allButton.disabled=!available.length;
  $('bulkDependencyCount').textContent=(message?message+' ':'')+selected.length+' selected · '+eligibleSelected.length+' selected eligible · '+available.length+' eligible overall';
  const warning=$('bulkDependencyWarning');
  warning.hidden=!['remove-word','remove-form'].includes(action.value);
  warning.textContent=action.value==='remove-word'
   ?'Removing a lexeme also removes all of its forms, even forms whose rows are unselected.'
   :'Only additional forms are eligible for this decision.';
 };
 const apply=scope=>{
  if($('confirmListRemoval').disabled)return;
  const candidates=scope==='selected'?rows.filter(row=>row.check.checked):rows;
  const targets=candidates.filter(eligible);
  const changed=targets.filter(({field})=>field.value!==action.value);
  for(const {field} of changed){field.value=action.value;syncDependencyFields(field);}
  refreshImpact();
  const skipped=candidates.length-targets.length;
  update(changed.length+' decisions updated.'+(skipped?' '+skipped+' ineligible rows kept their decisions.':''));
 };
 master.onchange=()=>{for(const {check} of rows)check.checked=master.checked;update();};
 for(const {check} of rows)check.onchange=()=>update();
 action.onchange=()=>update();
 selectedButton.onclick=()=>apply('selected');
 allButton.onclick=()=>apply('all');
 update();
}
function syncDependencyFields(field){
 const box=field.closest('.composition-dependency'),action=field.value;
 box.querySelector('[data-comp-revision]').hidden=action!=='revise';
 const whole=box.querySelector('[data-comp-whole]'),promotion=box.querySelector('[data-comp-promotion]');
 if(whole)whole.hidden=action!=='whole';
 if(promotion)promotion.hidden=action!=='promote';
}

function removalDependencyMarkup(owner,planned){
 const impacts=planned.dependencies.impacts,removed=new Set(planned.ids),all=owner.studio.bank;
 const bank=all.filter(m=>!removed.has(m.id)),names=new Map(all.map(m=>[m.id,m.text]));
 const showBulk=impacts.reduce((count,{dependencies})=>count+dependencies.filter(dep=>!dep.automatic).length,0)>1;
 const descriptions={direct:'Unchanged sole-morpheme form',altered:'Altered or unverified form',compound:'Contains a selected morpheme',alternative:'Has an unaffected analysis',unclear:'Unspecified bank link'};
 return `${impacts.length?`<section class="section-gap"><h3>Dependent lexemes</h3>
  <p class="hint">Review the decisions below. Unchanged sole-morpheme lexemes are removed automatically. Other decisions apply to the affected form or analysis. Choosing to remove a lexeme also removes all of its forms.</p>
  ${showBulk?bulkDependencyMarkup():''}
  ${impacts.map(({word,dependencies},wordIndex)=>`<fieldset class="ordered-row"><legend>${esc(word.word)} · ${esc(word.meaning)}</legend>
   ${dependencies.map((dep,formIndex)=>{
    const label=dep.form.id?dep.form.text+(dep.form.label?' · '+dep.form.label:''):dep.form.text+' · headword';
    const title=`<p><strong>${esc(label)}</strong> · ${descriptions[dep.kind]}<br><span class="hint">Selected morphemes: ${esc(dep.ids.map(id=>names.get(id)).join(', '))}</span></p>`;
    if(dep.automatic)return title+'<p class="diagnostic">This lexeme will also be removed.</p>';
    const canConfirm=dep.kind==='unclear'&&dep.ids.length===1&&!word.composition?.forms.length&&Composition.direct({components:dep.ids,altered:false},dep.form,all.find(m=>m.id===dep.ids[0]));
    const promotions=dep.form.id?[]:(word.composition?.forms||[]).filter(form=>form.analyses.some(a=>a.components.every(id=>!removed.has(id))));
    const options=[
     ...(dep.independent.length?[['alternative','Retire affected analysis and keep the alternative']]:[]),
     ['review','Keep for review'],
     ...(dep.kind==='unclear'?[['independent','Keep as independent and clear the bank link']]:[]),
     ...(canConfirm?[['confirm-direct','Confirm unchanged sole composition and remove lexeme']]:[]),
     ['whole','Keep as a single morpheme'],['revise','Keep and revise the analysis'],
     ...(dep.form.id?[['remove-form','Remove this form']]:[]),
     ...(promotions.length?[['promote','Remove headword and promote an unaffected form']]:[]),
     ['remove-word','Remove the lexeme too']
    ];
    return `<div class="composition-dependency" data-word-index="${wordIndex}" data-form-index="${formIndex}">
     ${title}
     ${dep.affected.length?`<p class="hint">Previous analysis: ${esc(dep.affected.map(a=>a.components.map(id=>names.get(id)).join(' + ')).join(' / '))}</p>`:''}
     ${showBulk?`<label class="row spaced"><input class="list-check" type="checkbox" data-dependency-select> Select ${esc(label)} for bulk decision</label>`:''}
     <label>Decision for ${esc(label)}<select data-comp-decision>${options.map(([id,text])=>`<option value="${id}">${esc(text)}</option>`).join('')}</select></label>
     <div data-comp-revision hidden>${analysisFields(bank)}</div>
     ${promotions.length?`<label data-comp-promotion hidden>Form to promote<select data-promote-form>
      ${promotions.map(form=>`<option value="${esc(form.id)}">${esc(form.text+(form.label?' · '+form.label:''))}</option>`).join('')}
     </select></label>`:''}
     ${dep.form.ipa?'':`<label data-comp-whole hidden>Pronunciation for the new morpheme<input data-new-ipa maxlength="200"></label>`}
    </div>`;
   }).join('')}
  </fieldset>`).join('')}
 </section>`:''}
 ${planned.paradigmRows.length?`<details class="spaced"><summary>${planned.rowsRemoved} paradigm row(s) will be removed</summary>
  <ul>${planned.paradigmRows.map(row=>`<li>${esc(row.definition)} · ${esc(row.row)}</li>`).join('')}</ul>
  ${planned.definitionsRemoved?`<p>${planned.definitionsRemoved} empty paradigm(s) will also be removed.</p>`:''}
 </details>`:''}
 ${owner.studio.boundaryRules.length?`<p class="hint">Word-formation boundary rules match sound or spelling sequences. They remain available for other forms.</p>`:''}
 <div id="removalExampleImpact" class="spaced">${removalExampleMarkup(planned.exampleLinks)}</div>`;
}
function removalExampleMarkup(links){
 return links.length?`<details class="spaced" open><summary>${links.length} grammar example(s) will lose lexicon links</summary>
 <p class="hint">The sentences and translations will be kept.</p><ul>${links.map(row=>`<li>${esc(row.text)} · ${esc(row.words.join(', '))}</li>`).join('')}</ul></details>`:'';
}
function removalChoices(dialog,planned){
 const choices=new Map();
 for(const box of dialog.querySelectorAll('.composition-dependency')){
  const {word,dependencies}=planned.dependencies.impacts[+box.dataset.wordIndex],dep=dependencies[+box.dataset.formIndex];
  const action=box.querySelector('[data-comp-decision]').value;
  const choice={action,analysis:action==='revise'?readAnalysis(box.querySelector('[data-comp-revision]')):null,
   ipa:box.querySelector('[data-new-ipa]')?.value,promoteId:box.querySelector('[data-promote-form]')?.value};
  if(!choices.has(word.id))choices.set(word.id,new Map());
  choices.get(word.id).set(dep.form.id,choice);
 }
 return choices;
}

document.addEventListener('click',e=>{
 const button=e.target.closest('[data-comp-action]');
 if(!button)return;
 const action=button.dataset.compAction,dialog=button.closest('#listRemovalDialog');
 const omitted=dialog?.removedCompositionIds||new Set();
 const bank=(lang().studio?.bank||[]).filter(m=>!omitted.has(m.id));
 if(action==='add-component'){
  const list=button.previousElementSibling;
  if(list.children.length>=30){toast('Use at most 30 components.');return;}
  list.insertAdjacentHTML('beforeend',componentSlot(bank));
  list.lastElementChild.querySelector('[data-entry-query]').focus();
 }
 if(action==='remove-component'){
  const slot=button.closest('.composition-slot'),list=slot.parentElement;
  const next=slot.nextElementSibling||slot.previousElementSibling;
  slot.remove();
  (next?.querySelector('[data-entry-query]')||list.nextElementSibling)?.focus();
 }
 if(action==='add-analysis'){
  const list=button.previousElementSibling;
  if(list.children.length>=20){toast('Use at most 20 analyses per form.');return;}
  list.insertAdjacentHTML('beforeend',analysisEditor(bank));
  list.lastElementChild.querySelector('[data-entry-query]').focus();
 }
 if(action==='remove-analysis')button.closest('.composition-analysis').remove();
 if(action==='add-form'){
  const list=$('compositionForms');
  if(list.children.length>=50){toast('Use at most 50 additional forms.');return;}
  list.insertAdjacentHTML('beforeend',formEditor(bank));
  list.lastElementChild.querySelector('[data-comp-text]').focus();
 }
 if(action==='remove-form')button.closest('.composition-form').remove();
});
