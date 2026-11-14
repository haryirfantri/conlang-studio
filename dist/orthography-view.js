'use strict';

let orthographyPage='scratchpad',orthographyCode='1C';
const spellingRuleFields=[
 ['name','Rule name'],['target','Target phonemes'],['spelling','Write as','literal'],
 ['left','Left context'],['right','Right context'],['enabled','Enabled','checkbox']
];

function drawOrthography(){
 const pages={scratchpad:'Scratchpad',rules:'Contextual rules',base:'Base mappings'};
 const cfg=sharedSoundConfig();
 $('view').innerHTML=heading('WRITING SYSTEM','Orthography','Explore how your language’s IPA becomes written form.')+
  `<div class="toolbar lab-tabs" role="group" aria-label="Orthography views">${Object.entries(pages).map(([id,label])=>
   `<button type="button" data-orthography-page="${id}" class="${orthographyPage===id?'primary':'ghost'}" aria-pressed="${orthographyPage===id}">${label}</button>`).join('')}</div>`+
  '<p id="toolMessage" class="diagnostic" role="alert" hidden></p>'+
  (orthographyPage==='base'?baseMappings(cfg):orthographyPage==='rules'?orthographyRules():spellingScratchpad());
 bindOrthography();
}

function baseMappings(cfg){
 const entries=cfg.inventory[orthographyCode];
 return `<form class="card" id="baseMappingsForm"><div class="card-head"><h2>Shared base mappings</h2>
  <div><label for="orthographyCode">Inventory category</label><select id="orthographyCode">${options(codeNames,orthographyCode)}</select></div></div>
  <p class="muted">These are the same spellings used in Phonology and Morphology. Saving here updates the shared inventory for future use. A blank spelling writes nothing.</p>
  <p class="hint">Mappings for tones can also be previewed in the scratchpad.</p>
  ${entries.length?`<label class="section-gap" for="mappingSearch">Search IPA, phoneme units, or spelling</label>
  <input id="mappingSearch" type="search" data-view-only><p id="mappingSearchCount" role="status" class="hint"></p>
  <div class="table-wrap section-gap" tabindex="0" role="region" aria-label="Base mappings">
  <table data-table-controls="manual"><thead><tr><th scope="col">Pronunciation</th><th scope="col">Phoneme units</th><th scope="col">Spelling</th></tr></thead>
  <tbody>${entries.map((entry,i)=>`<tr><td class="phonetic">${esc(entry.sound)}</td><td class="phonetic">${esc(orthographyCode==='T'?'—':LinguisticsCore.entryTokens(cfg,entry).join(' '))}</td>
   <td><input data-spelling-index="${i}" aria-label="Spelling for ${esc(entry.sound)}" value="${esc(entry.text)}"></td></tr>`).join('')}</tbody></table></div>
  <div class="actions"><button class="primary" type="submit" id="saveBaseMappings">Save base mappings</button></div>`:
  '<p class="empty">This category has no mappings. Add sounds in Phonology.</p>'}</form>`;
}

function orthographyRules(){
 return `<form class="card" id="orthographyRulesForm"><h2>Contextual spelling rules</h2>
  <p class="muted">At each position, the first matching enabled rule wins. Context is read from the original IPA.</p>
  <p class="hint">Enter space-separated phoneme units. Use [ClassName] for a saved class, * for any phoneme, and # for the word edge in a context. Blank spelling writes nothing.</p>
  ${editorRows('spellingRules','Rules in priority order',spellingRuleFields,lang().orthographyRules||[],100)}
  <div class="actions"><button type="submit" class="primary" id="saveOrthographyRules">Save rules</button></div></form>`;
}

function spellingScratchpad(){
 return `<form class="card" id="spellingScratchpad"><h2>IPA-to-spelling scratchpad</h2>
  <p class="muted">Preview the saved rules and base mappings. A preview never writes to your language.</p>
  <label for="scratchpadIpa" class="section-gap">IPA · one word per line</label>
  <textarea id="scratchpadIpa" spellcheck="false" maxlength="30000" aria-describedby="scratchpadHint"></textarea>
  <p id="scratchpadHint" class="hint">Use spaces to specify phoneme units within a word. When no rule applies, the longest available base mapping is used. Conflicting spellings are shown for review.</p>
  <button type="submit" class="primary spaced">Preview spelling</button>
  <div id="spellingResults" class="section-gap" aria-live="polite"></div></form>`;
}

function spellingResult(row){
 const written=value=>value===''?'∅':esc(value);
 if(row.issue)return `<section class="diagnostic"><strong class="phonetic">${esc(row.ipa)}</strong><p>${esc(row.issue)}</p></section>`;
 return `<section class="card spelling-result"><h3><span class="phonetic">${esc(row.ipa)}</span> → ${row.complete?written(row.spelling):'Review needed'}</h3>
  <div data-ordered-group>${row.steps.length>=6?orderedLookup('trace steps'):''}<div class="table-wrap" role="region" aria-label="Spelling trace" tabindex="0"><table data-table-controls="manual">
   <thead><tr><th scope="col">Source IPA</th><th scope="col">Spelling</th><th scope="col">Applied mapping</th></tr></thead>
   <tbody>${row.steps.map(step=>`<tr data-ordered-item><td class="phonetic">${esc(step.source.join(' '))}</td>
    <td>${step.issue?(step.choices?.map(written).join(' / ')||'—'):written(step.spelling)}</td>
    <td>${esc(step.issue||step.via)}</td></tr>`).join('')}</tbody></table></div></div></section>`;
}

function previewSpelling(input){
 return OrthographyCore.preview(input,clone(sharedSoundConfig()),lang().orthographyRules||[]);
}

function bindOrthography(){
 if($('spellingRules')){
  rememberEditor('spellingRules');
  $('orthographyRulesForm').onsubmit=toolError(async ()=>{
   const rules=readEditorRows('spellingRules',spellingRuleFields);
   OrthographyCore.compile(rules,OrthographyCore.phonologyFor(clone(sharedSoundConfig())));
   await updateLanguage(owner=>{owner.orthographyRules=rules;});
   rememberEditor('spellingRules');toast('Spelling rules saved');
  });
 }
 if($('baseMappingsForm')){
  if($('mappingSearch'))$('mappingSearch').oninput=()=>{
   const table=$('baseMappingsForm').querySelector('table'),query=workflowText($('mappingSearch').value);
   let count=0;
   filterWorkflowRows(table,row=>{
    const match=workflowText([...row.cells].map(cell=>cell.querySelector('input')?.value??cell.textContent).join(' ')).includes(query);
    if(match)count++;
    return match;
   });
   $('mappingSearchCount').textContent=count+' of '+table.tBodies[0].rows.length+' mappings shown';
  };
  $('orthographyCode').onchange=e=>{
   if(!canLeaveEditor()){e.target.value=orthographyCode;return;}
   orthographyCode=e.target.value;drawOrthography();$('orthographyCode').focus();
  };
  $('baseMappingsForm').onsubmit=toolError(async e=>{
   const cfg=clone(sharedSoundConfig());
   for(const field of $('baseMappingsForm').querySelectorAll('[data-spelling-index]'))
    cfg.inventory[orthographyCode][Number(field.dataset.spellingIndex)].text=field.value;
   Morphology.validate(cfg);
   await updateLanguage(owner=>{owner.lab=cfg;});
   labResults=[];drawOrthography();restoreActionFocus(e.submitter);toast('Shared spelling mappings saved');
  });
 }
 if($('spellingScratchpad')){
  $('scratchpadIpa').oninput=()=>$('spellingResults').replaceChildren();
  $('spellingScratchpad').onsubmit=e=>{
   e.preventDefault();
   const results=$('spellingResults');
   try{
    const rows=previewSpelling($('scratchpadIpa').value);
    results.innerHTML=rows.length?rows.map(spellingResult).join(''):'<p class="muted">Enter IPA to preview a spelling.</p>';
   }catch(error){results.textContent=error.message;}
  };
 }
}

function bindWordSpelling(){
 const ipa=$('ipa'),status=$('wordSpellingStatus'),apply=$('applyWordSpelling');
 let spelling=null,source='';
 const reset=()=>{spelling=null;status.textContent='';apply.hidden=true;};
 reset();ipa.oninput=reset;
 $('previewWordSpelling').onclick=()=>{
  reset();
  try{
   const rows=previewSpelling(ipa.value);
   if(rows.length!==1)throw Error('Enter the pronunciation of one word.');
   const row=rows[0];
   if(row.issue||!row.complete)throw Error(row.issue||'Review ambiguous or missing mappings in Orthography.');
   if(!row.spelling.trim()||row.spelling.length>$('word').maxLength)throw Error('The preview needs a nonempty spelling within the word field’s limit.');
   spelling=row.spelling;source=ipa.value;status.textContent='Proposed spelling: '+spelling;apply.hidden=false;
  }catch(error){status.textContent=error.message;}
 };
 apply.onclick=()=>{
  if(spelling===null||ipa.value!==source){reset();return;}
  $('word').value=spelling;reset();$('word').focus();
 };
}

document.addEventListener('click',e=>{
 const button=e.target.closest('[data-orthography-page]');
 if(!button||button.dataset.orthographyPage===orthographyPage||!canLeaveEditor())return;
 orthographyPage=button.dataset.orthographyPage;drawOrthography();focusViewButton(button,'data-orthography-page');
});
