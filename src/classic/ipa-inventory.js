'use strict';

const inventoryGroups={
 C:[['1C','Single consonants'],['2C','Two-part clusters'],['3C','Three-part clusters']],
 V:[['1V','Monophthongs'],['2V','Diphthongs'],['3V','Triphthongs']],
 K:[['1K','Single consonants'],['2K','Two-part clusters'],['3K','Three-part clusters']],
 T:[['T','Tones']]
};
const inventoryRoles={C:'Onset',V:'Nucleus',K:'Coda',T:'Tone'};
let chartInventoryCode='1C';
const chartRole=code=>code.at(-1);

function inventoryToggle(code,symbol,selected,detail=''){
 return `<button type="button" class="inventory-symbol" data-inventory-symbol="${esc(symbol)}"
  aria-label="${esc(symbol)} · ${esc(detail||inventoryRoles[chartRole(code)])}" aria-pressed="${selected}">${esc(symbol)}</button>`;
}

function ipaMatrix(code,places,rows,selected){
 const vowel=code==='1V';
 return `<div class="table-wrap ipa-matrix" tabindex="0" role="region" aria-label="${esc(inventoryRoles[chartRole(code)])} IPA chart">
  <table data-table-controls="manual" data-pagination="none" aria-label="${esc(inventoryRoles[chartRole(code)])} IPA reference">
  <thead><tr><th scope="col">${vowel?'Height':'Manner'}</th>${places.map(place=>`<th scope="col">${place}</th>`).join('')}</tr></thead>
  <tbody>${rows.map(([row,cells])=>`<tr><th scope="row">${row}</th>${cells.map((cell,i)=>`<td>${cell.split(' ').filter(Boolean)
   .map(symbol=>inventoryToggle(code,symbol,selected.has(symbol),row+', '+places[i])).join(' ')}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
}

function inventoryChart(cfg){
 const code=chartInventoryCode,role=chartRole(code),group=inventoryGroups[role];
 const entries=cfg.inventory[code],selected=new Set(entries.map(entry=>entry.sound));
 const matrix=code==='1V'?{places:ipaVowelPlaces,rows:ipaVowelRows}:
  ['1C','1K'].includes(code)?{places:ipaConsonantPlaces,rows:ipaConsonantRows}:null;
 const extras=matrix&&role!=='V'?ipaExtraConsonants:[];
 const reference=new Set([...(matrix?.rows.flatMap(([,cells])=>cells.flatMap(cell=>cell.split(' ').filter(Boolean)))||[]),...extras]);
 const opposite=role==='C'||role==='K'?cfg.inventory[code[0]+(role==='C'?'K':'C')]:[];
 const alternatives=new Map([...entries,...opposite.filter(entry=>!selected.has(entry.sound))].map(entry=>[entry.sound,entry]));
 const componentCodes=role==='V'?['1V']:['1'+role,'1'+(role==='C'?'K':'C')];
 const components=!matrix&&code!=='T'?[...new Set(componentCodes.flatMap(key=>cfg.inventory[key])
  .flatMap(entry=>LinguisticsCore.entryTokens(cfg,entry)))]:[];
 const groupName=group.find(([key])=>key===code)[1];
 return `<form id="inventoryChartForm" class="card">
  <div class="card-head"><div><div class="panel-kicker">Shared sound inventory</div><h2>${inventoryRoles[role]} · ${groupName}</h2></div>
  <button type="button" data-sound-page="inventory">Advanced inventory editor <svg class="ui-arrow" viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><path d="M4 12 12 4M4 4h8v8" fill="none" stroke="currentColor" stroke-width="1.5"/></svg></button></div>
  <button type="button" class="spaced" data-local-frequencies>Formation & frequencies for this role</button>
  <div class="row inventory-switch" role="group" aria-label="Inventory role">${Object.entries(inventoryRoles).map(([key,label])=>
   `<button type="button" class="${key===role?'primary':'ghost'}" data-inventory-code="${inventoryGroups[key][0][0]}" aria-pressed="${key===role}">${label}</button>`).join('')}</div>
  ${group.length>1?`<div class="row inventory-switch" role="group" aria-label="Inventory category">${group.map(([key,label])=>
   `<button type="button" class="${key===code?'primary':'ghost'}" data-inventory-category="${key}" aria-pressed="${key===code}">${label}</button>`).join('')}</div>`:''}
  <p class="muted">Select a sound to stage it for this role. Save to apply the staged changes. The chart uses the same inventory as Morphology.</p>
  <div class="fields section-gap">
   <label>Find IPA symbol<input id="inventorySymbolSearch" type="search" autocomplete="off" spellcheck="false" data-view-only></label>
   <label class="row"><input id="inventoryHighlightSelected" type="checkbox" class="list-check" data-view-only> Highlight selected sounds</label>
  </div><p class="hint" id="inventoryLookupStatus" role="status"></p>
  ${matrix?`<div class="section-gap">${ipaMatrix(code,matrix.places,matrix.rows,selected)}</div>`:''}
  ${extras.length?`<h3 class="section-gap">Other consonants</h3><div class="row">${extras.map(symbol=>inventoryToggle(code,symbol,selected.has(symbol))).join('')}</div>`:''}
  <div class="section-gap">
   <h3>${matrix?'Custom and shared entries':groupName}</h3>
   <p class="hint">${role==='C'||role==='K'?'Entries from the other consonant role can be selected here too.':'Choose the category that fits how this language treats the sound.'}</p>
   <div id="inventoryAlternatives" class="inventory-choices">${[...alternatives].filter(([symbol])=>!reference.has(symbol)).map(([symbol,entry])=>
    `<div>${inventoryToggle(code,symbol,selected.has(symbol))}
     <span class="hint">${entry.segmentationReview?'Segmentation needs review':esc(code==='T'?entry.text:LinguisticsCore.entryTokens(cfg,entry).join(' · '))}</span></div>`).join('')}</div>
   ${components.length?`<div class="section-gap"><h4>Build a sequence</h4>
    <p class="hint">Select units in order, then stage the sequence below.</p>
    <div class="row" role="group" aria-label="Sequence phoneme units">${components.map(unit=>
     `<button type="button" class="inventory-symbol" data-build-unit="${esc(unit)}" aria-label="Append ${esc(unit)}">${esc(unit)}</button>`).join('')}</div></div>`:''}
   <div class="fields section-gap">
    <label>IPA <input id="chartSound" autocomplete="off" spellcheck="false" maxlength="120"></label>
    ${code!=='T'?'<label>Phoneme units <input id="chartUnits" autocomplete="off" spellcheck="false" maxlength="240"></label>':''}
   </div>
   <p class="hint">${code==='T'?'Enter the tone symbol.':'For a sequence, separate its phoneme units with spaces, such as t r. For a single unit, you can leave that field blank.'} Edit exact spelling mappings in the advanced editor or Orthography.</p>
   <button type="button" id="stageInventorySound">Stage custom sound</button>
  </div>
  <p id="inventoryChartStatus" class="hint" role="status"></p>
  <div class="actions"><button type="button" id="resetInventoryChart">Reset draft</button><button id="saveInventoryChart" type="submit" class="primary">Save inventory</button></div>
 </form>`;
}

function bindInventoryChart(){
 const form=$('inventoryChartForm');
 if(!form)return;
 const code=chartInventoryCode,languageId=lang().id,initial=sharedSoundConfig();
 const existing=new Map(initial.inventory[code].map(entry=>[entry.sound,entry]));
 const role=chartRole(code),other=role==='C'||role==='K'?initial.inventory[code[0]+(role==='C'?'K':'C')]:[];
 const draft=new Set(existing.keys()),custom=new Map();
 const status=$('inventoryChartStatus'),saveButton=$('saveInventoryChart');
 const updateLookup=()=>{
  const query=$('inventorySymbolSearch').value.trim().normalize('NFC');
  const highlight=$('inventoryHighlightSelected').checked;
  let matches=0;
  for(const button of form.querySelectorAll('[data-inventory-symbol]')){
   const symbol=button.dataset.inventorySymbol,match=!!query&&symbol.normalize('NFC').includes(query);
   button.classList.toggle('inventory-lookup-match',match);
   button.classList.toggle('inventory-lookup-selected',highlight&&draft.has(symbol));
   if(match)matches++;
  }
  $('inventoryLookupStatus').textContent=query?matches+' matching symbols highlighted':'';
 };
 $('inventorySymbolSearch').oninput=$('inventoryHighlightSelected').onchange=updateLookup;
 const report=()=>{
  updateLookup();
  const added=[...draft].filter(sound=>!existing.has(sound)).length;
  const removed=[...existing.keys()].filter(sound=>!draft.has(sound)).length;
  form.dataset.dirty=String(!!(added||removed));
  saveButton.disabled=!(added||removed);
  status.textContent=added||removed?`${added} additions · ${removed} removals staged`:`${existing.size} saved in this category`;
 };
 report();
 form.onclick=e=>{
  const b=e.target.closest('button');
  if(!b)return;
  const category=b.dataset.inventoryCategory||b.dataset.inventoryCode;
  if(category){
   if(category!==code&&canLeaveEditor()){chartInventoryCode=category;drawSounds();focusViewButton(b,b.dataset.inventoryCategory?'data-inventory-category':'data-inventory-code');}
   return;
  }
  const unit=b.dataset.buildUnit;
  if(unit!==undefined){
   const units=$('chartUnits'),sound=$('chartSound');
   units.value=[...LinguisticsCore.split(units.value),unit].join(' ');
   sound.value=LinguisticsCore.split(units.value).join('');
   return;
  }
  const symbol=b.dataset.inventorySymbol;
  if(symbol!==undefined){
   if(draft.has(symbol))draft.delete(symbol);else draft.add(symbol);
   b.setAttribute('aria-pressed',String(draft.has(symbol)));
   report();
  }
 };
 $('resetInventoryChart').onclick=()=>{if(!canLeaveEditor())return;drawSounds();$('resetInventoryChart').focus();};
 $('stageInventorySound').onclick=()=>{
  try{
   const symbol=$('chartSound').value.trim(),units=LinguisticsCore.split($('chartUnits')?.value);
   if(!symbol||/\s/u.test(symbol))throw Error('Enter one IPA sound or sequence without spaces.');
   if(code!=='T'&&code[0]!=='1'&&!units.length)throw Error('Enter the phoneme units for this sequence.');
   if(units.length&&units.join('').normalize('NFC')!==symbol.normalize('NFC'))throw Error('The units must concatenate to the IPA sequence.');
   const currentButton=[...form.querySelectorAll('[data-inventory-symbol]')].find(b=>b.dataset.inventorySymbol===symbol);
   if(!currentButton){
    custom.set(symbol,units);
    $('inventoryAlternatives').insertAdjacentHTML('beforeend',`<div>${inventoryToggle(code,symbol,true)}<span class="hint">${esc(units.join(' · '))}</span></div>`);
   }else currentButton.setAttribute('aria-pressed','true');
   draft.add(symbol);$('chartSound').value='';if($('chartUnits'))$('chartUnits').value='';
   report();
  }catch(error){status.textContent=error.message;}
 };
 form.onsubmit=async e=>{
  e.preventDefault();
  if(saveButton.disabled)return;
  saveButton.disabled=true;
  let failure;
  try{
   requireSavedFrequencyDraft();
   const cfg=clone(sharedSoundConfig()),removed=[...existing.keys()].filter(sound=>!draft.has(sound));
   if(lang().id!==languageId)throw Error('Reopen the inventory for this language.');
   const order=[...[...existing.keys()].filter(symbol=>draft.has(symbol)),...[...draft].filter(symbol=>!existing.has(symbol))];
   cfg.inventory[code]=order.map(symbol=>{
    const entry=existing.get(symbol)||other.find(item=>item.sound===symbol);
    if(entry)return clone(entry);
    const next={sound:symbol,text:symbol},units=custom.get(symbol);
    if(units?.length)LinguisticsCore.setEntry(cfg,next,units);
    return next;
   });
   LinguisticsCore.ensure(cfg);Morphology.validate(cfg);Morphology.complete(cfg);
   if(removed.length){
    if(!confirm(`Remove ${removed.length} entries from this role and category? A recovery checkpoint will be saved first.`))return;
    await checkpointBefore('Before removing chart inventory entries');
   }
   await updateLanguage(owner=>{owner.lab=cfg;});
   labResults=[];if(form.isConnected){drawSounds();$('resetInventoryChart').focus();}toast('Shared inventory saved locally');
  }catch(error){failure=error.message;}
  finally{if(form.isConnected){report();if(failure)status.textContent=failure;}}
 };
}

function suggestedSoundClasses(p){
 const units=new Set(p.phonemes.map(unit=>unit.symbol));
 const cards=Object.entries(ipaClassSuggestions).map(([name,reference])=>{
  const members=reference.split(' ').filter(unit=>units.has(unit));
  if(!members.length)return '';
  return `<div class="card class-suggestion"><h3>${name}</h3><p class="phonetic">${members.join(' · ')}</p>
   <button type="button" data-stage-class="${name}" data-class-members="${members.join(' ')}">Stage ${name}</button></div>`;
 }).join('');
 return `<details class="table-filter-panel section-gap"><summary>Suggested sound classes</summary>
  <p class="hint">These suggestions use recognized IPA symbols in your current phoneme units. Stage a class to edit its name or members before saving.</p>
  <div class="class-suggestions">${cards||'<p class="muted">Add recognized phoneme units to see suggestions.</p>'}</div></details>`;
}

function bindSuggestedClasses(){
 const form=$('unitsForm');
 if(!form)return;
 form.addEventListener('click',e=>{
  const button=e.target.closest('[data-stage-class]');
  if(!button)return;
  const name=button.dataset.stageClass,rows=$('phonemeClasses').querySelector('.ordered-rows');
  if([...rows.querySelectorAll('[data-editor-field="name"]')].some(input=>input.value.trim()===name)){
   toast('A draft or saved class already uses '+name+'.');return;
  }
  if(rows.children.length>=100){toast('This editor has reached its row limit.');return;}
  rows.insertAdjacentHTML('beforeend',editorRow(classFields,{name,members:button.dataset.classMembers}));
  rows.lastElementChild.querySelector('input').focus();
 });
}
