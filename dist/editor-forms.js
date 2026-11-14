'use strict';

function mountFormSuggestions(dialog, writtenId, ipaId, statusId){
 const written=$(writtenId),ipa=$(ipaId),holder=dialog.querySelector('[data-form-suggestions]');
 dialog.formSuggestionFields=[written,ipa];
 const owner=lang().id;
 dialog.suggestedForm=null;
 dialog.semanticProposalDraft=null;
 holder.innerHTML=`
  <button type="button" data-generate-draft>Suggest forms</button>
  <p class="hint" role="status" data-draft-feedback></p>
  <div data-draft-candidates></div>`;
 const generate=holder.querySelector('[data-generate-draft]');
 const feedback=holder.querySelector('[data-draft-feedback]');
 const results=holder.querySelector('[data-draft-candidates]');
 generate.onclick=()=>{
  results.replaceChildren();
  try{
   if(lang().id!==owner)throw Error('The language changed. Reopen the editor.');
   const settings=SoundSystem.upgrade({lab:clone(lang().lab),soundMigration:clone(lang().soundMigration??null)}).lab;
   const seed=uid();
   const batch=Morphology.generate(GenerationReview.effectiveConfig(lang(),settings),{count:3,seed});
   const candidates=batch.results.filter(result=>
    result.text.trim()&&result.phonetic.trim()
    &&result.text.length<=written.maxLength&&result.phonetic.length<=ipa.maxLength);
   generate.textContent='Randomize again';
   feedback.textContent=candidates.length
    ? candidates.length+' of 3 suggestions available. Choose a form to update this draft.'
    : batch.errors[0]||'No form fits the active rules and field limits.';
   for(const [index,result] of candidates.entries()){
    const candidate=document.createElement('div'),id=uid();
    candidate.className='draft-candidate';
    candidate.innerHTML=`<span><strong>${esc(result.text)}</strong> <span class="phonetic">/${esc(result.phonetic)}/</span></span>
     <button type="button" aria-label="Use this form, suggestion ${index+1}: ${esc(result.text)}">Use this form</button>`;
    candidate.querySelector('button').onclick=()=>{
     dialog.suggestedForm={id,written:result.text,ipa:result.phonetic,shape:AssignmentFrequencies.shape(result)};
     written.value=result.text;
     ipa.value=result.phonetic;
     ipa.dispatchEvent(new Event('input',{bubbles:true}));
     feedback.textContent='Form applied to this draft. Review it before saving.';
     if($(statusId))$(statusId).textContent='';
     written.focus();
    };
    results.append(candidate);
   }
  }catch(error){feedback.textContent=error.message;}
 };
}
function editorFormProvenance(dialog, record, written, ipa, existing){
 const candidate=dialog.suggestedForm;
 if(!candidate)return {};
 if(candidate.written.trim()===written&&candidate.ipa.trim()===ipa){
  const earlier=existing?AdditionReview.sources(record):[];
  return {sourceResultId:candidate.id,sourceResultIds:[...earlier,candidate.id]};
 }
 if(dialog.formSuggestionBaseline[0]===written&&dialog.formSuggestionBaseline[1]===ipa)return {};
 // A manually altered candidate no longer represents an exact generated form.
 if(!existing)return {sourceResultId:undefined,sourceResultIds:undefined};
 return {};
}

// Suggestions modify only the open draft after an explicit Apply action.
function proposalSignature({type,pos,senses}){const primary=senses?.[0]||{};return JSON.stringify([type,Semantics.classKey(pos),primary.conceptId,primary.gloss,primary.definition,primary.function]);}
function rememberSuggestion(holder,proposal,values){
 Semantics.assertProposal(proposal,{type:values.type,pos:values.pos,conceptId:values.senses[0].conceptId});
 holder.semanticProposalDraft={proposal,signature:proposalSignature(values)};
}
function suggestionProvenance(holder,values){
 const saved=holder?.semanticProposalDraft;if(!saved)return {};
 if(saved.signature!==proposalSignature(values))return {semanticProposal:undefined}; // Explicit manual edits remain unrestricted.
 Semantics.assertProposal(saved.proposal,{type:values.type,pos:values.pos,conceptId:values.senses[0].conceptId});
 return {semanticProposal:Semantics.proposalTrace(saved.proposal)};
}
function mountMeaningRandomization(holder,fields,type,{record}={}){
 const owner=lang().id;let proposal;
 const chosenType=()=>fields.type?$(fields.type).value:type;
 holder.innerHTML='<button type="button" data-random-meaning>Suggest random meaning</button>'+(fields.pos?'<button type="button" data-random-classification class="spaced">Suggest meaning and classification</button>':'')+'<p class="hint" data-random-preview role="status"></p><button type="button" data-apply-random hidden>Use this suggestion</button>';
 const suggest=holder.querySelector('[data-random-meaning]'),all=holder.querySelector('[data-random-classification]'),preview=holder.querySelector('[data-random-preview]'),apply=holder.querySelector('[data-apply-random]');
 function propose(reroll){
  proposal=null;apply.hidden=true;
  try{
   if(owner!==lang().id)throw Error('The language changed. Reopen this editor.');
   const currentType=chosenType();if(!currentType&&!reroll)throw Error('Choose a morpheme type, or suggest meaning and classification together.');
   const pos=fields.pos?$(fields.pos).value.trim():'';
   proposal=Semantics.select(lang(),{type:currentType||'random',classMode:reroll?'random':pos?'fixed':'suggested',...(pos&&!reroll?{pos}:{}),record,exclude:[$(fields.concept).value].filter(Boolean)});
   preview.textContent=proposal.gloss+' · '+proposal.suggestedType+' · '+proposal.suggestedPos+' · '+proposal.contribution+' '+(proposal.definition||proposal.function||'');
   apply.hidden=false;suggest.textContent='Randomize again';
  }catch(error){preview.textContent=error.message;}
 }
 suggest.onclick=()=>propose(false);if(all)all.onclick=()=>propose(true);
 apply.onclick=()=>{
  if(!proposal||owner!==lang().id)return;
  // Applying a proposal is atomic: type, class, concept, gloss and starter travel together.
  for(const [field,id] of Object.entries(fields))$(id).value=proposal[field==='meaning'?'gloss':field==='concept'?'conceptId':field==='pos'?'suggestedPos':field==='type'?'suggestedType':field]||'';
  if(fields.pos)rememberSuggestion(holder,proposal,{type:chosenType(),pos:$(fields.pos).value,senses:[{conceptId:proposal.conceptId,gloss:proposal.gloss,definition:proposal.definition,function:proposal.function}]});
  preview.textContent='Applied '+proposal.suggestedType+' · '+proposal.suggestedPos+' · '+proposal.contribution+' Review and save to keep it.';apply.hidden=true;
 };
}
document.addEventListener('focusin',event=>{if(event.target.id==='bankType')event.target.dataset.previousType=event.target.value;});
document.addEventListener('change',event=>{
 if(event.target.id!=='bankType'||event.target.value!=='random')return;
 try{applySemanticSuggestion('bank','type');}catch(error){event.target.value=event.target.dataset.previousType||'root';showEditorError(error.message,event.target.closest('dialog'));}
},true);
