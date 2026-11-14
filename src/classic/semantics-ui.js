'use strict';
let lexiconPage='entries';
const semanticEditing={dictionary:null,bank:null};
const sensePrefix=kind=>kind==='bank'?'bank':'word';
function posInput(id,value,required=true){return `<input id="${id}" list="lexicalPosHints" maxlength="80" ${required?'required':''} value="${esc(value)}" placeholder="e.g. noun, stative verb, classifier"><p class="hint">Class labels are editable and case-sensitive. Use the categories of your language.</p>`;}
document.body.insertAdjacentHTML('beforeend',`<datalist id="lexicalPosHints">${Semantics.standardPos.map(pos=>`<option value="${pos}">`).join('')}</datalist>`);
$('pos').outerHTML=posInput('pos','noun');
const meaningLabel=document.querySelector('label[for="meaning"]');if(meaningLabel)meaningLabel.textContent='Primary gloss / close equivalent *';$('meaning').maxLength=400;
function exampleMarkup(example={text:'',translation:'',gloss:''}){return `<div class="sense-example"><div class="fields"><div><label>Language sentence<textarea data-example-field="text" maxlength="6000">${esc(example.text)}</textarea></label></div><div><label>Translation<textarea data-example-field="translation" maxlength="6000">${esc(example.translation)}</textarea></label></div><div class="full"><label>Interlinear gloss · optional<input data-example-field="gloss" maxlength="6000" value="${esc(example.gloss)}"></label></div></div><button type="button" data-sense-action="remove-example">Remove example</button></div>`;}
function senseMarkup(kind,s,index,retainId){
 const id=sensePrefix(kind)+'-'+uid(),catalog=Semantics.linkableCatalog(lang(),s.conceptId||retainId);
 const choices=[...catalog.filter(c=>c.active),...catalog.filter(c=>!c.active)].map(c=>({
  id:c.id,label:c.label,detail:Semantics.sourceLabels[c.source]+(c.subdomain?' · '+c.subdomain:c.active?'':' · Inactive')
 }));
 return `<fieldset class="sense-block section-gap" data-sense-id="${esc(s.id)}"><legend>${index===0?'Primary sense':'Additional sense'}</legend>${index?`<label for="${id}-gloss">Gloss / close equivalent *</label><input id="${id}-gloss" data-sense-field="gloss" maxlength="400" required value="${esc(s.gloss)}">`:'<p class="hint">Uses the primary gloss above. A short translation label helps you find the entry; the definition or function specifies its scope.</p>'}${entryPicker({id:id+'-concept',label:'Concept from Semantics · optional',empty:'No concept linked',
 clear:'Clear concept',choices,value:s.conceptId,field:'data-sense-field="conceptId"'})}<button type="button" class="spaced" data-sense-action="use-concept">Use concept starter</button><div data-concept-preview hidden></div><p class="hint">Linking preserves your wording. Preview the starter before replacing any fields.</p><label for="${id}-definition">Definition</label><textarea id="${id}-definition" data-sense-field="definition" maxlength="6000" placeholder="What exactly does this sense include or exclude?">${esc(s.definition)}</textarea><label for="${id}-function">Grammatical function</label><textarea id="${id}-function" data-sense-field="function" maxlength="6000" placeholder="For grammatical morphemes: describe scope, position and grammatical effect.">${esc(s.function)}</textarea><details class="spaced" ${s.examples?.length?'open':''}><summary>Usage examples · sentences and translations</summary><p class="hint">Write examples in your language with translations. Suggestions do not invent sentences without your grammar.</p><div class="sense-examples">${(s.examples||[]).map(exampleMarkup).join('')}</div><button type="button" class="spaced" data-sense-action="add-example">＋ Add example</button></details>${index?'<button type="button" class="spaced" data-sense-action="remove-sense">Remove this sense</button>':''}</fieldset>`;}
function semanticEditorHtml(kind,record,retainId){semanticEditing[kind]={id:record.id,linkedId:kind==='bank'?record.dictionaryEntryId:record.morphemeId,owner:lang().id};const senses=Semantics.senses(record),examples=senses.reduce((sum,s)=>sum+s.examples.length,0);return `<details id="${sensePrefix(kind)}SenseEditor" class="semantic-editor lexical-section" data-sense-kind="${kind}"><summary>Meaning &amp; senses${record.id?` · ${senses.length} ${senses.length===1?'sense':'senses'} · ${examples} ${examples===1?'example':'examples'}`:''}</summary><p class="hint">Keep definitions for lexical senses and functions for grammatical senses. You can link several senses to different concepts, or leave concepts unlinked.</p><div class="sense-list">${Semantics.senses(record).map((s,i)=>senseMarkup(kind,s,i,i===0?retainId:undefined)).join('')}</div><button type="button" class="spaced" data-sense-action="add-sense">＋ Add sense</button></details>`;}
function mountSemanticEditor(kind,record,retainId){$('wordSenseSlot').innerHTML=semanticEditorHtml(kind,record,retainId);}
function readSemanticEditor(kind,validate=true){const box=$(sensePrefix(kind)+'SenseEditor');if(!box)return null;const items=[...box.querySelectorAll('.sense-block')].map((block,index)=>{const get=key=>block.querySelector('[data-sense-field="'+key+'"]')?.value.trim()||'';return {id:block.dataset.senseId,conceptId:get('conceptId'),gloss:index?get('gloss'):$(kind==='bank'?'bankMeaning':'meaning').value.trim(),definition:get('definition'),function:get('function'),examples:[...block.querySelectorAll('.sense-example')].map(row=>Object.fromEntries(['text','translation','gloss'].map(k=>[k,row.querySelector('[data-example-field="'+k+'"]').value.trim()]))).filter(e=>e.text||e.translation||e.gloss)}});if(validate)Semantics.validateSenses(items);return items;}
function semanticFormFields(kind){if(semanticEditing[kind]?.owner!==lang().id)throw Error('The language changed. Reopen the entry.');const senses=readSemanticEditor(kind);return senses?{senses,...suggestionProvenance($(kind==='bank'?'studioDialog':'wordDialog'),{type:kind==='bank'?$('bankType').value:'root',pos:$(kind==='bank'?'bankLexiconPos':'pos').value,senses})}:{};}
function applyConceptToSense(kind,block,concept){if(!concept)throw Error('Choose a vocabulary concept first.');const box=$(sensePrefix(kind)+'SenseEditor'),index=[...box.querySelectorAll('.sense-block')].indexOf(block);if(index===0)$(kind==='bank'?'bankMeaning':'meaning').value=concept.gloss;else block.querySelector('[data-sense-field="gloss"]').value=concept.gloss;for(const field of ['definition','function'])block.querySelector('[data-sense-field="'+field+'"]').value=concept[field];const choice=block.querySelector('[data-sense-field="conceptId"]');setEntryPicker(choice,concept.id);if(concept.pos){if(kind==='dictionary')$('pos').value=concept.pos;else if($('bankLexiconPos'))$('bankLexiconPos').value=concept.pos;}}
function applySemanticSuggestion(kind,field){
 const bank=kind==='bank',ids=bank?{meaning:'bankMeaning',type:'bankType',notes:'bankNotes'}:{meaning:'meaning',pos:'pos',notes:'wordNotes'};
 const draft=Object.fromEntries(Object.entries(ids).map(([key,id])=>[key,$(id).value]));let next={...draft},items=null;
 if(field!=='notes'){
  items=readSemanticEditor(kind,false);const editing=semanticEditing[kind];
  if(editing?.owner!==lang().id)throw Error('The language changed. Reopen the entry.');
  const language={...lang(),...(!isAddingAssignment(kind)?{assignmentFrequencies:undefined}:{}),words:lang().words.filter(w=>bank?w.id!==editing.linkedId:w.id!==editing.id),studio:{...lang().studio,bank:(lang().studio?.bank||[]).filter(m=>bank?m.id!==editing.id:m.id!==editing.linkedId)}};
  if(field==='type'&&!items[0].conceptId&&draft.meaning.trim())throw Error('Link a concept before randomizing only its classification, or use Randomize all to propose a complete combination.');
  const type=bank?(field==='meaning'?draft.type:'random'):'root';
  const fixedClass=field==='meaning'&&(!bank||!['prefix','suffix'].includes(type)&&$('bankLexiconPos')?.dataset.manualChoice);
  const pos=fixedClass?$(bank?'bankLexiconPos':'pos').value:undefined;
  const chosen=Semantics.select(language,{type,pos,classMode:fixedClass?'fixed':'random',record:assignmentRecord(kind),...(field==='type'&&items[0].conceptId?{conceptId:items[0].conceptId}:{}),exclude:items.slice(field==='type'?1:0).map(s=>s.conceptId).filter(Boolean)});
  if(field==='all'||field==='type'){if(bank)next.type=chosen.suggestedType;else next.pos=chosen.suggestedPos;}
  if(bank&&['prefix','suffix'].includes(chosen.suggestedType)){for(const id of ['bankCanStandAlone','bankAlsoDictionary'])if($(id))$(id).checked=false;if($('bankLexiconOptions'))$('bankLexiconOptions').hidden=true;}
  if(bank&&$('bankLexiconPos'))$('bankLexiconPos').value=chosen.suggestedPos;
  if(field==='all'||field==='meaning'){
   next.meaning=chosen.gloss;items[0]={...items[0],conceptId:chosen.conceptId,gloss:chosen.gloss,definition:chosen.definition,function:chosen.function};
  }
  if(field==='type'&&!items[0].conceptId){next.meaning=chosen.gloss;items[0]={...items[0],conceptId:chosen.conceptId,gloss:chosen.gloss,definition:chosen.definition,function:chosen.function};}
  rememberSuggestion($(bank?'studioDialog':'wordDialog'),chosen,{type:bank?next.type:'root',pos:bank?chosen.suggestedPos:next.pos,senses:items});
 }
 if(field==='notes'||field==='all')next.notes=LexicalSuggestions.randomize(kind,'notes',{...next,...(!bank&&!LexicalSuggestions.partsOfSpeech.includes(next.pos)?{pos:'other'}:{})}).notes;
 for(const key of Object.keys(ids))if(next[key]!==draft[key])$(ids[key]).value=next[key];
 if(items)$(sensePrefix(kind)+'SenseEditor').querySelector('.sense-list').innerHTML=items.map((s,i)=>senseMarkup(kind,s,i)).join('');
 const status=$(bank?'bankSuggestionStatus':'wordSuggestionStatus');if(status)status.textContent=field==='notes'?'Notes suggested. Review before saving.':'Suggested from reviewed compatible combinations. Review the concept, gloss, type, and class before saving.';
}
document.addEventListener('change',event=>{if(event.target.id==='bankLexiconPos')event.target.dataset.manualChoice='true';});
function semanticSummary(record){if(!record.senses)return esc(record.meaning);const concepts=new Map(Semantics.catalog(lang()).map(c=>[c.id,c.label]));return `<span>${esc(record.meaning)}</span><details class="sense-summary spaced"><summary>${record.senses.length} sense${record.senses.length===1?'':'s'} · definitions & examples</summary>${record.senses.map((s,i)=>`<section class="sense-display"><strong>${i+1}. ${esc(s.gloss)}</strong>${s.conceptId?`<p class="hint">Concept: ${esc(concepts.get(s.conceptId)||s.conceptId)}</p>`:''}${s.definition?`<p><b>Definition:</b> ${esc(s.definition)}</p>`:''}${s.function?`<p><b>Function:</b> ${esc(s.function)}</p>`:''}${!s.definition&&!s.function?'<p class="hint">Definition or function not yet specified.</p>':''}${i===0&&record.semanticProposal?`<p class="hint"><b>Suggestion origin:</b> ${esc(record.semanticProposal.type)} · ${esc(record.semanticProposal.pos)} · ${esc(record.semanticProposal.contribution)}</p>`:''}${s.examples.map(e=>`<blockquote><p>${esc(e.text)}</p>${e.gloss?`<p class="hint">${esc(e.gloss)}</p>`:''}<p>${esc(e.translation)}</p></blockquote>`).join('')}</section>`).join('')}</details>`;}
const vocabularyStage={1:'Core',2:'Expanded',3:'Culture / custom'};
async function persistVocabulary(cfg){const next=clone(state),language=next.languages.find(l=>l.id===lang().id);language.vocabulary=cfg;Semantics.validateLanguage(language);Composition.validateLanguage(language);const owner=lang(),fingerprint=WorkspaceCore.digest(owner);if(typeof SyntaxCore!=='undefined')next.languages[next.languages.findIndex(l=>l.id===owner.id)]=await reviewSyntaxReferenceLoss(owner,language);if(lang().id!==owner.id||WorkspaceCore.digest(lang())!==fingerprint)throw Error('The language changed. Reopen this entry.');if(typeof SyntaxCore!=='undefined'&&SyntaxCore.externalLossImpact(owner,language).length)await checkpointBefore('Before removing linked lexical references');if(lang().id!==owner.id||WorkspaceCore.digest(lang())!==fingerprint)throw Error('The language changed during checkpoint creation. Review the edit again.');await commitWorkspace(next);}
function updateVocabularyStatus(){$('saveStatus').textContent='Saved in this browser';}
document.addEventListener('change',event=>{
 if(!event.target.matches('[data-entry-value][data-sense-field="conceptId"]'))return;
 const preview=event.target.closest('.sense-block').querySelector('[data-concept-preview]');
 preview.hidden=true;
 delete preview.dataset.concept;
});
document.addEventListener('click',event=>{
 const button=event.target.closest('button[data-sense-action]');
 if(!button)return;
 const editor=button.closest('[data-sense-kind]'),kind=editor.dataset.senseKind;
 const block=button.closest('.sense-block');
 try{
  switch(button.dataset.senseAction){
   case 'add-sense': {
    const list=editor.querySelector('.sense-list');
    if(list.children.length>=50)throw Error('Use at most 50 senses per entry.');
    list.insertAdjacentHTML('beforeend',senseMarkup(kind,{id:uid(),conceptId:'',gloss:'',definition:'',function:'',examples:[]},1));
    list.lastElementChild.querySelector('[data-sense-field="gloss"]').focus();
    break;
   }
   case 'remove-sense':
    block.remove();
    editor.querySelector('[data-sense-action="add-sense"]').focus();
    break;
   case 'add-example': {
    const list=block.querySelector('.sense-examples');
    if(list.children.length>=50)throw Error('Use at most 50 examples per sense.');
    list.insertAdjacentHTML('beforeend',exampleMarkup());
    list.lastElementChild.querySelector('[data-example-field="text"]').focus();
    break;
   }
   case 'remove-example':
    button.closest('.sense-example').remove();
    block.querySelector('[data-sense-action="add-example"]').focus();
    break;
   case 'use-concept':
   case 'apply-concept': {
    const concept=Semantics.catalog(lang()).find(c=>c.id===block.querySelector('[data-sense-field="conceptId"]').value);
    if(!concept)throw Error('Choose a vocabulary concept first.');
    const preview=block.querySelector('[data-concept-preview]');
    if(button.dataset.senseAction==='apply-concept'&&preview.dataset.concept===concept.id){
     applyConceptToSense(kind,block,concept);
     preview.hidden=true;
     block.querySelector('[data-sense-action="use-concept"]').focus();
     break;
    }
    const classLabel=kind==='bank'?'Lexicon word class':'Word class';
    preview.innerHTML=`<div class="diagnostic spaced"><strong>Replace with this starter</strong><ul>
     <li>Gloss · ${esc(concept.gloss)}</li><li>Definition · ${esc(concept.definition||'Clear this field')}</li>
     <li>Grammatical function · ${esc(concept.function||'Clear this field')}</li>${concept.pos?`<li>${classLabel} · ${esc(concept.pos)}</li>`:''}
     </ul><p>Examples stay intact.</p><button type="button" data-sense-action="apply-concept">Apply starter</button>
     <button type="button" data-sense-action="cancel-concept">Cancel preview</button></div>`;
    preview.dataset.concept=concept.id;preview.hidden=false;
    preview.querySelector('button').focus();
    break;
   }
   case 'cancel-concept':
    block.querySelector('[data-concept-preview]').hidden=true;
    block.querySelector('[data-sense-action="use-concept"]').focus();
    break;
  }
 }catch(error){showEditorError(error.message,button.closest('dialog'));}
},true);
async function commitLexicalChange(change){const next=clone(state),language=next.languages.find(l=>l.id===lang().id);if(change.words)language.words=change.words;if(change.bank){language.studio??=StudioData.empty();language.studio.bank=change.bank;}Semantics.validateLanguage(language);Composition.validateLanguage(language);const owner=lang(),fingerprint=WorkspaceCore.digest(owner);if(typeof SyntaxCore!=='undefined')next.languages[next.languages.findIndex(l=>l.id===owner.id)]=await reviewSyntaxReferenceLoss(owner,language);if(lang().id!==owner.id||WorkspaceCore.digest(lang())!==fingerprint)throw Error('The language changed. Reopen this entry.');if(typeof SyntaxCore!=='undefined'&&SyntaxCore.externalLossImpact(owner,language).length)await checkpointBefore('Before removing linked lexical references');if(lang().id!==owner.id||WorkspaceCore.digest(lang())!==fingerprint)throw Error('The language changed during checkpoint creation. Review the edit again.');await commitWorkspace(next);}
