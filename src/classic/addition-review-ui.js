'use strict';
async function persistAdditionPlan(plan){if(plan.languageId!==lang().id||plan.base!==JSON.stringify(lang()))throw Error('The language changed. Review the addition again.');const next=clone(state),index=next.languages.findIndex(l=>l.id===plan.languageId);Semantics.validateLanguage(plan.language);GenerationReview.validateLanguage(plan.language);AdditionReview.validateLanguage(plan.language);Composition.validateLanguage(plan.language);next.languages[index]=plan.language;await commitWorkspace(next);}
function additionMessage(plan){return `${plan.bankAdded} added to bank · ${plan.lexiconAdded} added to lexicon${plan.sensesAdded?' · '+plan.sensesAdded+' new sense(s)':''}${plan.drafted?' · '+plan.drafted+' meaning draft(s)':''}${plan.queued?' · '+plan.queued+' exact match(es) awaiting review':''}${plan.skipped?' · '+plan.skipped+' already added, skipped or awaiting review':''}${plan.conflicts?.length?' · '+plan.conflicts.length+' links need review':''}`;}
function openGeneratedPairing(results,requestedDestination,scope){
 const trigger=document.activeElement,ownerId=lang().id,batch=labResults;
 const seed=activeGeneration()?.seed||batch.seed||'';
 if(!$('generatedPairingDialog'))document.body.insertAdjacentHTML('beforeend','<dialog id="generatedPairingDialog" aria-labelledby="generatedPairingTitle"></dialog>');
 const dialog=$('generatedPairingDialog');
 dialog.innerHTML=`<form id="generatedPairingForm"><h2 id="generatedPairingTitle">Pair generated forms</h2>
  <p class="muted">${results.length} ${scope==='selected'?'selected':'generated'} forms. Review the pairings before saving.</p>
  <div class="fields section-gap">
   <label for="pairingType">Morpheme type<select id="pairingType" autofocus>
    <option value="root">Root</option><option value="random">Random · per form</option><option value="prefix">Prefix</option><option value="suffix">Suffix</option>
    <option value="particle">Particle</option><option value="other">Other · requires a configured combination</option>
   </select></label>
   <label for="pairingPool">Concept pool<select id="pairingPool"><option value="active">Eligible active lists</option><option value="grammar">Grammatical concepts</option></select></label>
  <label for="pairingWordClass">Word class<select id="pairingWordClass"><option value="suggested">Keep concept suggestion</option><option value="random">Random · use assignment frequencies</option>${AssignmentFrequencies.categories(lang(),'classes').map(label=>`<option value="class:${esc(label)}">${esc(label)}</option>`).join('')}</select></label></div>
  <p class="hint">Random assignments choose reviewed compatible concept/type/class combinations, then use each existing form’s syllable count and structures. Configure them in Morphology → Assignment frequencies. Forms and IPA stay unchanged.</p><p id="pairingEligibility" class="hint" role="status"></p>
  <button type="button" id="previewGeneratedPairing" class="spaced">Preview pairings</button>
  <div id="generatedPairingResults" class="section-gap" aria-live="polite"></div>
  <div class="actions"><button type="button" id="cancelGeneratedPairing">Cancel</button><button type="submit" id="saveGeneratedPairing" class="primary" disabled>Save pairings</button></div>
 </form>`;
 let plan;
 const type=$('pairingType'),pool=$('pairingPool'),save=$('saveGeneratedPairing'),output=$('generatedPairingResults');
 const options=()=>({type:type.value,pool:pool.value,canStandAlone:type.value==='particle'||type.value==='other',destination:requestedDestination,uid,seed,allowDrafts:true,wordClass:$('pairingWordClass').value});
 const reset=()=>{
  plan=undefined;save.disabled=true;output.replaceChildren();$('previewGeneratedPairing').textContent='Preview pairings';
  const alert=dialog.querySelector('[data-editor-error]');if(alert)alert.hidden=true;
  const affix=type.value==='prefix'||type.value==='suffix';
  pool.disabled=false;
  const eligibility=Semantics.eligibility(lang(),results,Semantics.additionOptions(options()));
  const destination=requestedDestination==='bank'||affix?'Morpheme Bank':type.value==='random'?'Morpheme Bank; eligible standalone forms also go to Lexicon':'Morpheme Bank and Lexicon';
  $('pairingEligibility').textContent=`${eligibility.conceptCount} reviewed concepts fit these choices · ${eligibility.formsWithProposal} of ${eligibility.total} forms have a positive-weight candidate before batch reservations. Destination: ${destination}. Forms without a compatible proposal become meaning drafts.`;
  rememberDialog(dialog);
 };
 type.onchange=pool.onchange=$('pairingWordClass').onchange=reset;
 $('previewGeneratedPairing').onclick=()=>{
  try{
   if(ownerId!==lang().id||batch!==labResults)throw Error('The language or batch changed. Open a new preview.');
   const alert=dialog.querySelector('[data-editor-error]');if(alert)alert.hidden=true;
   plan=AdditionReview.ingestGenerated(lang(),results,options());
   $('previewGeneratedPairing').textContent='Randomize again';
   output.innerHTML=`<h3>Pairing preview</h3><p>${esc(additionMessage(plan))}</p>${plan.pairings.length?
    `<div class="toolbar section-gap" role="group" aria-label="Filter pairing outcomes">
     ${['','Bank + Lexicon','Morpheme bank','Match review','Meaning draft',...new Set(plan.pairings.map(row=>row.status).filter(status=>!['Bank + Lexicon','Morpheme bank','Match review','Meaning draft'].includes(status)))].map(outcome=>
      `<button type="button" data-pairing-outcome="${esc(outcome)}" aria-pressed="${!outcome}">${esc(outcome||'All outcomes')} · ${outcome?plan.pairings.filter(row=>row.status===outcome).length:plan.pairings.length}</button>`).join('')}
    </div><p class="hint" id="pairingFilterStatus" role="status"></p>
    <div class="table-wrap section-gap" tabindex="0" role="region" aria-label="Proposed pairings">
    <table aria-label="Proposed pairings" data-table-controls="manual">
    <thead><tr><th scope="col">Form</th><th scope="col">Type</th><th scope="col">Word class</th><th scope="col">Proposed gloss</th><th scope="col">Contribution</th><th scope="col">Outcome</th></tr></thead>
    <tbody>${plan.pairings.map(row=>`<tr data-outcome="${esc(row.status)}"><td><strong>${esc(row.form)}</strong><br><span class="lexeme-ipa">/${esc(row.ipa)}/</span></td><td>${esc(row.type||'—')}</td><td>${esc(row.pos||'—')}</td><td>${esc(row.gloss||'—')}</td><td>${esc(row.contribution||'—')}</td><td>${esc(row.status)}</td></tr>`).join('')}</tbody>
    </table></div>`:'<p class="hint">These forms already have a saved entry, a draft, or a review decision.</p>'}`;
   output.onclick=event=>{
    const button=event.target.closest('[data-pairing-outcome]');
    if(!button)return;
    const outcome=button.dataset.pairingOutcome;
    output.querySelectorAll('[data-pairing-outcome]').forEach(item=>item.setAttribute('aria-pressed',String(item===button)));
    filterWorkflowRows(output.querySelector('table'),row=>!outcome||row.dataset.outcome===outcome);
    const count=plan.pairings.filter(row=>!outcome||row.status===outcome).length;
    $('pairingFilterStatus').textContent=count+' of '+plan.pairings.length+' shown. Saving applies to the entire preview.';
   };
   save.disabled=!plan.pairings.length;
  }catch(error){plan=undefined;save.disabled=true;showEditorError(error.message,dialog);}
 };
 $('generatedPairingForm').onsubmit=async ()=>{
  if(!plan?.pairings.length||ownerId!==lang().id||batch!==labResults)throw Error('Preview the current batch again before saving.');
  await persistAdditionPlan(plan);
  dialog.close();
  drawEnhancedResults();
  restoreActionFocus(trigger);
  toast(additionMessage(plan));
 };
 reset();
 showProtectedDialog(dialog,$('cancelGeneratedPairing'));
}
function additionReviewNotice(){const count=AdditionReview.review(lang()).pending.length,drafts=AdditionReview.drafts(lang()).length;return count||drafts?`<aside class="match-review-notice diagnostic section-gap" role="status"><strong>${count} exact match(es) · ${drafts} meaning draft(s)</strong><p>Resolve exact matches and assign meanings to saved drafts in the Lexicon.</p><button data-go="lexicon" data-section="matches">Review additions <svg class="ui-arrow" viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><path d="M4 12 12 4M4 4h8v8" fill="none" stroke="currentColor" stroke-width="1.5"/></svg></button></aside>`:'';}
function matchDestination(item){return item.destination==='bank'?'Morpheme bank':item.destination==='word'?'Lexicon':'Bank + lexicon';}
function proposalSummary(item){return `${item.proposed.meaningSource==='match-needs-meaning'?'<p class="hint">No unused concept was available. This proposal copies the existing meaning; edit it before adding a new sense.</p>':''}${semanticSummary(item.proposed)}<p class="hint">Incoming ${item.origin==='bank-transfer'?'bank type':'type'}: ${esc(item.proposed.type)} · suggested word class: ${esc(item.proposed.pos)}</p>${item.proposed.notes?`<details><summary>Incoming notes</summary><p class="match-notes">${esc(item.proposed.notes)}</p></details>`:''}`;}
function candidateLabel(c,index){return `${index+1}. ${c.bank&&c.word?'Bank + lexicon':c.word?'Lexicon':'Bank'} · ${c.word?.meaning||c.bank.meaning} · ${c.word?.pos||c.bank.type}`;}
function candidateSummary(c){if(!c)return '<p class="hint">The original matches were edited or removed. Skip this item or keep a separate entry.</p>';const r=c.word||c.bank;return `<div class="match-existing"><strong>Existing meaning</strong>${semanticSummary(r)}<p class="hint">${c.bank?'Morpheme type: '+esc(c.bank.type)+'. ':''}${c.word?'Word class: '+esc(c.word.pos)+'. ':''}${c.bank&&c.word?'Reciprocally linked bank and lexicon entries.':''}</p>${r.notes?`<details><summary>Existing notes</summary><p class="match-notes">${esc(r.notes)}</p></details>`:''}<button ${c.word?'data-edit="'+esc(c.word.id)+'"':'data-vocab-bank="'+esc(c.bank.id)+'"'}>Open existing entry</button></div>`;}
const matchTypeOptions=[['','Any morpheme type'],['unassigned','Unassigned'],['root','Root'],['prefix','Prefix'],['suffix','Suffix'],['particle','Particle'],['other','Other']];
const matchDestinationOptions=[['','Any destination'],['bank','Morpheme bank'],['word','Lexicon'],['dictionary','Bank + Lexicon']];
const reviewFilterViews=new Map();
function reviewFilterState(table){
 const key=JSON.stringify([lang().id,table]);
 if(!reviewFilterViews.has(key))reviewFilterViews.set(key,{});
 return reviewFilterViews.get(key);
}
function matchesReviewFilters(table,fields){
 return Object.entries(reviewFilterState(table)).every(([key,value])=>!value||fields[key]===value);
}
function reviewFilters(table,fields){
 const saved=reviewFilterState(table);
 return `<div class="fields section-gap" data-review-table="${table}">${fields.map(([key,label,choices])=>
  workflowSelect(label,table+'-'+key,choices,saved[key]||'','data-review-filter="'+key+'"')).join('')}</div>`;
}
document.addEventListener('change',event=>{
 if(!event.target.matches('[data-review-filter]'))return;
 const controls=event.target.closest('[data-review-table]');
 const table=controls.dataset.reviewTable;
 reviewFilterState(table)[event.target.dataset.reviewFilter]=event.target.value;
 filterWorkflowRows($(table),row=>matchesReviewFilters(table,row.dataset));
});
function meaningDraftsPanel(){
 const rows=AdditionReview.drafts(lang());
 if(!rows.length)return '';
 return `<section class="card section-gap"><h2>Meaning drafts</h2><p class="muted">These generated forms are saved here until you assign a meaning. Entries sent to the Lexicon also go to the Morpheme Bank.</p>
  ${reviewFilters('meaningDraftTable',[['type','Morpheme type',matchTypeOptions],['destination','Destination',matchDestinationOptions]])}
  <div class="table-wrap"><table id="meaningDraftTable" aria-label="Meaning drafts"><thead><tr><th>Form</th><th>Pronunciation</th><th>Type</th><th>Destination</th><th>Actions</th></tr></thead><tbody>
   ${rows.map(row=>`<tr data-workflow-hidden="${!matchesReviewFilters('meaningDraftTable',{type:row.type||'unassigned',destination:row.destination})}" data-type="${esc(row.type||'unassigned')}" data-destination="${esc(row.destination)}"><td>${esc(row.text)}</td><td>/${esc(row.phonetic)}/</td><td>${esc(row.type||'unassigned')}</td><td>${matchDestination(row)}</td><td><button data-meaning-draft="${esc(row.id)}">Assign meaning</button> <button data-discard-draft="${esc(row.id)}">Discard draft</button></td></tr>`).join('')}
  </tbody></table></div></section>`;
}
function openMeaningDraft(id){
 const row=AdditionReview.drafts(lang()).find(item=>item.id===id);if(!row)return;
 const owner=lang().id,bound=['prefix','suffix'].includes(row.type);
 semanticsDialog('Assign a draft meaning',`<p><strong>${esc(row.text)}</strong> /${esc(row.phonetic)}/ · ${esc(row.type||'Unassigned type')} · ${matchDestination(row)}</p>
  <label for="draftType">Morpheme type *</label><select id="draftType" required><option value="">Choose a type…</option>${['root','prefix','suffix','particle','other'].map(type=>`<option value="${type}" ${type===row.type?'selected':''}>${type}</option>`).join('')}</select>
  <p class="hint">An unassigned type stays unresolved until you choose it or apply a complete suggestion. Prefixes and suffixes save to the Morpheme Bank only.</p>
  <label for="draftMeaning">Gloss *</label><input id="draftMeaning" required maxlength="400">
  <label for="draftConcept">Concept · optional</label><select id="draftConcept"><option value="">No concept linked</option>${Semantics.linkableCatalog(lang()).map(c=>`<option value="${esc(c.id)}">${esc(c.label)}</option>`).join('')}</select>
  <label for="draftPos">Word class *</label>${posInput('draftPos',row.pos||(bound?'not applicable':''))}
  <label for="draftDefinition">Definition</label><textarea id="draftDefinition" maxlength="6000"></textarea>
  <label for="draftFunction">Grammatical function</label><textarea id="draftFunction" maxlength="6000"></textarea>
  <div id="draftRandomization"></div><label for="draftNotes">Notes</label><textarea id="draftNotes">${esc(row.notes)}</textarea>`,'Save draft entry',async()=>{
   if(lang().id!==owner)throw Error('The language changed. Reopen the draft.');
   const meaning=$('draftMeaning').value.trim(),type=$('draftType').value,pos=$('draftPos').value.trim();
   const senses=[{id:'sense-1',conceptId:$('draftConcept').value,gloss:meaning,definition:$('draftDefinition').value.trim(),function:$('draftFunction').value.trim(),examples:[]}];
   const out=AdditionReview.completeDraft(lang(),id,{type,meaning,pos,notes:$('draftNotes').value.trim(),senses,...suggestionProvenance($('draftRandomization'),{type,pos,senses})},{uid});
   await persistAdditionPlan(out);return additionMessage(out);
  });
 $('draftType').onchange=()=>{if(['prefix','suffix'].includes($('draftType').value))$('draftPos').value='not applicable';else if($('draftPos').value==='not applicable')$('draftPos').value='';};
 mountMeaningRandomization($('draftRandomization'),{type:'draftType',pos:'draftPos',meaning:'draftMeaning',concept:'draftConcept',definition:'draftDefinition',function:'draftFunction'},row.type,{record:row});
}
function reviewBulkToolbar(table,action){
 const label=action==='skip'?'Skip selected':'Reopen selected';
 return `<div class="toolbar spaced" data-review-bulk="${table}">
  <label class="row"><input class="list-check" type="checkbox" data-review-select-visible> Select visible ${action==='skip'?'matches':'skipped matches'}</label>
  <button type="button" data-bulk-match-action="${action}" disabled>${label}</button>
  <span class="hint" data-review-bulk-count role="status">0 selected</span>
 </div>`;
}
function reviewBulkCell(item){
 return `<td><input class="list-check" type="checkbox" data-review-select="${esc(item.id)}" aria-label="Select match for ${esc(item.proposed.text)}"></td>`;
}
function refreshReviewBulk(toolbar){
 const fields=[...$(toolbar.dataset.reviewBulk).querySelectorAll('[data-review-select]')];
 const visible=fields.filter(field=>!field.closest('tr').hidden),selected=fields.filter(field=>field.checked);
 const hidden=selected.filter(field=>field.closest('tr').hidden).length;
 const master=toolbar.querySelector('[data-review-select-visible]');
 master.checked=visible.length>0&&visible.every(field=>field.checked);
 master.indeterminate=!master.checked&&visible.some(field=>field.checked);
 master.disabled=!visible.length;
 toolbar.querySelector('button').disabled=!selected.length;
 toolbar.querySelector('[data-review-bulk-count]').textContent=selected.length+' selected · '+hidden+' off this page or hidden by filters';
 return {visible,selected,hidden};
}
document.addEventListener('table-visibility',event=>{
 const toolbar=document.querySelector('[data-review-bulk="'+event.target.id+'"]');
 if(toolbar)refreshReviewBulk(toolbar);
});
document.addEventListener('change',event=>{
 const field=event.target;
 if(field.matches('[data-review-select-visible]')){
  const toolbar=field.closest('[data-review-bulk]'),checked=field.checked;
  for(const input of refreshReviewBulk(toolbar).visible)input.checked=checked;
  refreshReviewBulk(toolbar);
 }else if(field.matches('[data-review-select]')){
  const toolbar=document.querySelector('[data-review-bulk="'+field.closest('table').id+'"]');
  if(toolbar)refreshReviewBulk(toolbar);
 }
});
function openBulkMatchDecision(button){
 const action=button.dataset.bulkMatchAction,toolbar=button.closest('[data-review-bulk]');
 const {selected,hidden}=refreshReviewBulk(toolbar),ids=selected.map(field=>field.dataset.reviewSelect);
 if(!ids.length)return;
 const count=ids.length,verb=action==='skip'?'Skip':'Reopen';
 semanticsDialog(verb+' '+count+' '+(count===1?'match':'matches')+'?',`
  <p>${count} selected · ${hidden} hidden by filters. This applies to all selected matches.</p>
  <p>${action==='skip'?'Skipped matches go to decision history, where they can be reopened.':'These skipped matches return to the review queue.'} Existing lexical records are preserved.</p>`,
  verb+' '+(count===1?'match':'matches'),async ()=>{
   await persistAdditionPlan(AdditionReview.moveSkipped(lang(),ids,action));
   return count+' '+(count===1?'match':'matches')+' '+(action==='skip'?'skipped':'reopened')+'.';
  });
}
function additionReviewPage(){const data=AdditionReview.review(lang());return meaningDraftsPanel()+`<section class="card"><h2>Match review</h2><p class="muted">${data.pending.length} pending match${data.pending.length===1?'':'es'} in ${esc(lang().name)}. Exact spelling and pronunciation are compared; similar forms stay separate. Nonmatching forms are added immediately.</p><p class="hint spaced">Add as another sense keeps the existing primary gloss, notes, word class, morpheme type and free-word status. Linked records receive the added sense together. Identical senses are not appended twice. Incoming notes remain in decision history. If classes or meanings should remain distinct, keep a separate entry.</p>${data.pending.length?`${reviewFilters('pendingMatchTable',[
 ['type','Morpheme type',matchTypeOptions],['destination','Destination',matchDestinationOptions],
 ['status','Match status',[['','Any match status'],['single','One live target'],['multiple','Multiple live targets'],['missing','No live target']]]
 ])}${reviewBulkToolbar('pendingMatchTable','skip')}<div class="table-wrap section-gap"><table id="pendingMatchTable" data-default-sort="1" aria-label="Pending addition matches"><thead><tr><th scope="col" data-table-skip><span class="visually-hidden">Select match</span></th><th>Queued</th><th>Form / pronunciation</th><th>Destination</th><th>Incoming meaning</th><th>Existing match</th><th>Actions</th></tr></thead><tbody>${data.pending.map(item=>{const rows=AdditionReview.candidates(lang(),item),status=!rows.length?'missing':rows.length===1?'single':'multiple';return `<tr data-workflow-hidden="${!matchesReviewFilters('pendingMatchTable',{type:item.proposed.type,destination:item.destination,status})}" data-type="${esc(item.proposed.type)}" data-destination="${esc(item.destination)}" data-status="${status}">${reviewBulkCell(item)}<td data-sort-value="${esc(item.created)}">${esc(when(item.created))}</td><td><strong>${esc(item.proposed.text)}</strong><br>/${esc(item.proposed.phonetic)}/</td><td>${matchDestination(item)}${item.origin==='bank-transfer'?'<p class="hint">The source bank entry is preserved. Adding a sense updates the chosen existing entry; keeping separate creates the source’s own linked lexicon entry.</p>':''}</td><td>${proposalSummary(item)}${item.origin!=='bank-transfer'?`<button data-edit-match="${esc(item.id)}">Edit incoming meaning</button>`:''}</td><td>${rows.length?`<label class="hint" for="match-target-${esc(item.id)}">Choose existing entry</label><select id="match-target-${esc(item.id)}" data-match-target="${esc(item.id)}" aria-label="Existing match for ${esc(item.proposed.text)}">${rows.map((c,i)=>`<option value="${esc(c.key)}">${esc(candidateLabel(c,i))}</option>`).join('')}</select>`:''}<div data-match-preview="${esc(item.id)}">${candidateSummary(rows[0])}</div></td><td><div class="match-actions"><button data-resolve-match="${esc(item.id)}" data-match-choice="skip">Skip</button><button data-resolve-match="${esc(item.id)}" data-match-choice="sense" ${rows.length?'':'disabled'}>Add as another sense</button><button data-resolve-match="${esc(item.id)}" data-match-choice="separate">Keep as a separate entry</button></div></td></tr>`}).join('')}</tbody></table></div>`:'<div class="empty">No pending matches. Matching forms from future additions will appear here.</div>'}<details class="section-gap"><summary>Decision history · ${data.resolved.length}</summary><p class="hint">Skipped additions stay skipped if the same result is submitted again. Reopen a skipped match to change that decision. Decisions belong to this language; existing entries are never merged automatically.</p>${data.resolved.length?`${reviewFilters('matchHistoryTable',[
 ['decision','Decision',[['','Any decision'],['skip','Skipped'],['sense','Added as a sense'],['separate','Kept separate']]],
 ['destination','Destination',matchDestinationOptions]
 ])}${data.resolved.some(item=>item.action==='skip')?reviewBulkToolbar('matchHistoryTable','reopen'):''}<div class="table-wrap"><table id="matchHistoryTable" aria-label="Addition match history"><thead><tr><th scope="col" data-table-skip><span class="visually-hidden">Select match</span></th><th>Form</th><th>Destination</th><th>Decision</th><th>Incoming meaning / notes</th><th>Actions</th></tr></thead><tbody>${data.resolved.slice().reverse().map(item=>`<tr data-workflow-hidden="${!matchesReviewFilters('matchHistoryTable',{decision:item.action,destination:item.destination})}" data-decision="${esc(item.action)}" data-destination="${esc(item.destination)}">${item.action==='skip'?reviewBulkCell(item):'<td></td>'}<td>${esc(item.proposed.text)}<br>/${esc(item.proposed.phonetic)}/</td><td>${matchDestination(item)}</td><td>${({skip:'Skipped',sense:'Added as a sense',separate:'Kept separate'})[item.action]}</td><td>${proposalSummary(item)}</td><td>${item.action==='skip'?`<button data-reopen-match="${esc(item.id)}">Reopen skipped match</button>`:lang().words.some(w=>w.id===item.wordId)?`<button data-edit="${esc(item.wordId)}">Open saved entry</button>`:lang().studio?.bank.some(m=>m.id===item.bankId)?`<button data-vocab-bank="${esc(item.bankId)}">Open saved entry</button>`:'<span class="hint">Entry no longer present</span>'}</td></tr>`).join('')}</tbody></table></div>`:'<p class="muted spaced">No decisions yet.</p>'}</details></section>`;}
function editMatchProposal(id){const item=AdditionReview.review(lang()).pending.find(x=>x.id===id);if(!item)return;const owner=lang().id,sense=Semantics.senses(item.proposed)[0];let dialog=$('matchProposalDialog');if(!dialog){document.body.insertAdjacentHTML('beforeend','<dialog id="matchProposalDialog" aria-labelledby="matchProposalTitle"></dialog>');dialog=$('matchProposalDialog')}dialog.innerHTML=`<form id="matchProposalForm"><h2 id="matchProposalTitle">Incoming meaning: ${esc(item.proposed.text)}</h2><p class="hint">Edits apply to the proposal. Existing entries stay unchanged until you choose a decision. Additional senses and examples are preserved.</p><label for="matchGloss">Primary gloss / equivalent *</label><input id="matchGloss" required maxlength="400" value="${esc(sense.gloss)}"><label for="matchConcept">Vocabulary concept · optional</label><select id="matchConcept"><option value="">No concept linked</option>${Semantics.linkableCatalog(lang(),sense.conceptId).map(c=>`<option value="${esc(c.id)}" ${c.id===sense.conceptId?'selected':''}>${esc(c.label)}</option>`).join('')}</select><p class="hint">Check the concept link when changing the gloss; no automatic meaning equivalence is assumed.</p><label for="matchDefinition">Definition</label><textarea id="matchDefinition" maxlength="6000">${esc(sense.definition)}</textarea><label for="matchFunction">Grammatical function</label><textarea id="matchFunction" maxlength="6000">${esc(sense.function)}</textarea><label for="matchPos">Suggested word class</label>${posInput('matchPos',item.proposed.pos)}<div id="matchRandomization"></div><label for="matchNotes">Incoming notes</label><textarea id="matchNotes">${esc(item.proposed.notes)}</textarea><div class="actions"><button type="button" id="cancelMatchProposal">Cancel</button><button class="primary">Save incoming meaning</button></div></form>`;$('matchProposalForm').onsubmit=async e=>{e.preventDefault();try{if(owner!==lang().id)throw Error('The language changed. Reopen this proposal.');const out=AdditionReview.editProposal(lang(),id,{meaning:$('matchGloss').value.trim(),conceptId:$('matchConcept').value,definition:$('matchDefinition').value.trim(),function:$('matchFunction').value.trim(),pos:$('matchPos').value.trim(),notes:$('matchNotes').value.trim(),...suggestionProvenance($('matchRandomization'),{type:item.proposed.type,pos:$('matchPos').value.trim(),senses:[{...sense,conceptId:$('matchConcept').value,gloss:$('matchGloss').value.trim(),definition:$('matchDefinition').value.trim(),function:$('matchFunction').value.trim()}]})});await persistAdditionPlan(out);dialog.close();render();toast('Incoming meaning updated. Existing entries unchanged.')}catch(error){showEditorError(error.message,dialog);}};mountMeaningRandomization($('matchRandomization'),{pos:'matchPos',meaning:'matchGloss',concept:'matchConcept',definition:'matchDefinition',function:'matchFunction'},item.proposed.type,{record:item.proposed});showProtectedDialog(dialog,$('cancelMatchProposal'));}
document.addEventListener('change',e=>{const input=e.target;if(!input.dataset.matchTarget)return;const item=AdditionReview.review(lang()).pending.find(x=>x.id===input.dataset.matchTarget);if(!item)return;const preview=[...document.querySelectorAll('[data-match-preview]')].find(x=>x.dataset.matchPreview===item.id);if(preview)preview.innerHTML=candidateSummary(AdditionReview.candidates(lang(),item).find(c=>c.key===input.value));},true);
document.addEventListener('click',async e=>{const b=e.target.closest('button');if(!b)return;try{
 if(b.dataset.bulkMatchAction){openBulkMatchDecision(b);return;}
 if(b.dataset.vocabBank){
  const entry=lang().studio?.bank.find(m=>m.id===b.dataset.vocabBank);
  if(entry)editBank(entry);
  return;
 }
 if(b.dataset.meaningDraft){openMeaningDraft(b.dataset.meaningDraft);return;}
 if(b.dataset.discardDraft){
  if(!confirm('Discard this meaning draft? You can submit the generated form again from its batch.'))return;
  await persistAdditionPlan(AdditionReview.discardDraft(lang(),b.dataset.discardDraft));render();toast('Draft discarded');return;
 }
 if(b.dataset.editMatch)editMatchProposal(b.dataset.editMatch);if(b.dataset.resolveMatch){const out=AdditionReview.resolve(lang(),b.dataset.resolveMatch,b.dataset.matchChoice,{candidateKey:$('match-target-'+b.dataset.resolveMatch)?.value,uid});await persistAdditionPlan(out);render();toast(b.dataset.matchChoice==='skip'?'Match skipped. Reopen it from decision history if needed.':b.dataset.matchChoice==='sense'?out.sensesAdded+' new sense(s) added; existing fields preserved.':additionMessage(out));}if(b.dataset.reopenMatch){await persistAdditionPlan(AdditionReview.reopen(lang(),b.dataset.reopenMatch));render();toast('Skipped match reopened.');}}catch(error){toast(error.message)}},true);
