'use strict';
let labPage='generate',rulePosition='mono',ruleForm='MI',ruleLevel='syllable',ruleCode='1C',labResults=[],labSeed='',labCount=6;
const codeNames={'1C':'Single onset','2C':'Double onset','3C':'Triple onset','1V':'Single vowel','2V':'Diphthong','3V':'Triphthong','1K':'Single coda','2K':'Double coda','3K':'Triple coda',T:'Tone'};
const posNames={mono:'Monosyllabic',iS:'Initial',mS:'Middle',fS:'Final'};
const formNames={O:'V · O',AL:'VK · AL',MI:'CV · MI',RUN:'CVK · RUN'};
function config(){return SoundSystem.upgrade(lang()).lab}
function options(obj,current){return Object.entries(obj).map(([v,t])=>`<option value="${esc(v)}" ${v===current?'selected':''}>${esc(t)}</option>`).join('')}
function weightsTable(key,title){const rows=config().rules[key]||[];return `<section class="section-gap"><h4 class="tw:my-0 tw:[font:1.125rem/1.4_var(--serif)]">${esc(title)}</h4>${rows.length?`<div class="table-wrap"><table class="weights" data-table-controls="manual" data-pagination="none" aria-label="${esc(title)}"><thead><tr><th>Choice</th><th>Frequency · 0–10</th></tr></thead><tbody>${rows.map((r,i)=>`<tr><td>${esc(formNames[r.value]&&key.startsWith('SF')?formNames[r.value]:key.includes(' Formation|')?(codeNames[r.value]||r.value):r.value)}${key.startsWith('SF|')&&!config().allowedForms.includes(r.value)?'<div class="hint">Unavailable in Phonology</div>':''}</td><td><input type="number" min="0" max="10" step="1" required value="${r.weight}" data-weight="${esc(key)}" data-row="${i}" ${key.startsWith('SF|')&&!config().allowedForms.includes(r.value)?'disabled':''} aria-label="Frequency for ${esc(r.value)}"></td></tr>`).join('')}</tbody></table></div>`:'<p class="muted section-gap">No entries yet. Add sounds in the inventory first.</p>'}</section>`}
function drawLab(){if(labPage==='inventory'){tab='sounds';soundPage='chart';render();return}if(['constraints','saved','bank','builder','snapshots','exclusion'].includes(labPage)){drawStudioPage();return}const cfg=config();Morphology.complete(cfg);$('breadcrumb').textContent='Morphology';let body='';
if(labPage==='rules')body=generationSettingsOverview()+`<form id="weightsForm" class="card section-gap" aria-labelledby="morphemeLengthTitle"><h2 id="morphemeLengthTitle">Morpheme length</h2><p class="muted">Language defaults · used by the existing generator. Sound and syllable preferences are edited in Phonology.</p>${frequencyExplanation()}${weightsTable('MF','Syllables per morpheme')}<p data-frequency-error role="alert" tabindex="-1" hidden></p><button type="submit" class="primary">Save morpheme lengths</button></form>`;
if(labPage==='assignments')body=assignmentWeightsPage();
if(labPage==='generate')body=`<div class="grid generator-layout"><form id="labGenerateForm" class="card generator-panel"><div class="panel-kicker">01 / The experiment</div><h2>Generate morphemes</h2><div class="fields"><div class="full"><label for="labMethod">Randomization method</label><select id="labMethod" style="width:100%">${options({three:'Three-step randomization',fixed:'Fixed two-step randomization',dynamic:'Dynamic two-step randomization',hybrid:'Hybrid randomization',random:'Random per morpheme'},cfg.method)}</select></div><div><label for="labCount">Number of forms</label><input id="labCount" type="number" min="1" max="50" value="${labCount}" required></div><div><label for="labSeed">Seed (optional)</label><input id="labSeed" value="${esc(labSeed)}" placeholder="A repeatable experiment" maxlength="100"></div></div><div id="hybridFields" class="section-gap" ${!['hybrid','random'].includes(cfg.method)?'hidden':''}><div class="label">Hybrid method per stage</div><p class="hint">Random per morpheme selects each of the four methods with equal probability. A hybrid choice uses these settings.</p><div class="fields section-gap">${Object.entries({form:'Syllable form',formation:'Cluster / vowel size',sound:'Sound realization',tone:'Tone'}).map(([id,title])=>`<div><label for="hybrid-${id}">${title}</label><select id="hybrid-${id}">${options({three:'Random pool index',fixed:'Syllable index',dynamic:'Occurrence index'},cfg.hybrid[id])}</select></div>`).join('')}</div></div><div class="section-gap"><label><input id="allowRepeats" type="checkbox" style="width:auto;margin-right:8px" ${cfg.allowRepeats?'checked':''}> Allow repeats within this batch</label><p class="hint">Off by default: identical pronunciations are skipped, even if their spellings or syllable breaks differ. Tones count as part of pronunciation. Enable repeats for unrestricted frequency sampling.</p></div><div class="actions"><button class="primary">↻ Generate forms</button></div><p class="hint">Generate forms, then review them individually or use the bulk actions below. Bulk additions assign editable random meanings.</p></form><section class="system-panel"><div class="panel-kicker">02 / Your sound palette</div><h2>A language, in parts.</h2><p>Shared inventory from Phonology. This summary is read only.</p>${soundPalette(cfg)}<button data-go="sounds" class="palette-edit">Edit in Phonology <svg class="ui-arrow" viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><path d="M4 12 12 4M4 4h8v8" fill="none" stroke="currentColor" stroke-width="1.5"/></svg></button><details><summary>How the methods work</summary><p class="muted section-gap">Each frequency table builds a pool of 10 results. A frequency of 0 excludes a choice; 10 always admits it to a draw. Each draw selects uniformly from its admitted choices. Three-step chooses random pool indices; fixed two-step uses syllable indices; dynamic two-step advances by use of each table. Hybrid lets you mix these by stage. Fresh pools are built for each candidate morpheme, so fixed and dynamic indices do not reuse an entire form across the batch. The seed repeats a batch with unchanged settings.</p><p class="muted section-gap">Empty draws are retried. Monosyllabic and initial settings are independent, including when you use the same seed.</p></details></section></div><div id="labOutput" class="section-gap"></div>`;
$('view').innerHTML=heading('BUILD BELOW THE WORD','Morphology','Generate roots and affixes using the shared sounds and rules for each syllable position.','<button data-go="sounds" data-section="chart" class="ghost">Edit sounds in Phonology <svg class="ui-arrow" viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><path d="M4 12 12 4M4 4h8v8" fill="none" stroke="currentColor" stroke-width="1.5"/></svg></button>')+`<div class="toolbar lab-tabs">${optionsTabs()}</div>`+body;
bindLab();if(labPage==='generate')drawLabResults();
}
const morphologyGroups=[['Generate',{generate:'Generate',saved:'Saved & compare',exclusion:'Exclusion'}],['Configure',{rules:'Generation overview',assignments:'Assignment frequencies',constraints:'Constraints'}],['Develop',{bank:'Morpheme bank',builder:'Word formation',snapshots:'Snapshots'}]];
const morphologyLastViews=new Map();
function optionsTabs(){
 const current=morphologyGroups.find(([name,pages])=>Object.hasOwn(pages,labPage))||morphologyGroups[0];
 const memories=morphologyLastViews.get(lang().id)||{};memories[current[0]]=labPage;morphologyLastViews.set(lang().id,memories);
 return `<div class="morphology-navigation"><div role="group" aria-label="Morphology workflows" class="toolbar">${morphologyGroups.map(([name,pages])=>`<button type="button" data-lab-page="${memories[name]||Object.keys(pages)[0]}" aria-pressed="${current[0]===name}" class="${current[0]===name?'primary':'ghost'}">${name}</button>`).join('')}</div><div role="group" aria-label="${current[0]} views" class="toolbar">${Object.entries(current[1]).map(([v,t])=>`<button type="button" data-lab-page="${v}" class="${labPage===v?'primary':'ghost'}" ${labPage===v?'aria-current="page"':''}>${t}</button>`).join('')}</div></div>`;
}
function soundPalette(cfg){const families={C:['Onset',['1C','2C','3C']],V:['Nucleus',['1V','2V','3V']],K:['Coda',['1K','2K','3K']],T:['Tone',['T']]};return `<div class="sound-palette">${Object.entries(families).map(([role,[name,codes]])=>{const sounds=[...new Set(codes.flatMap(code=>cfg.inventory[code].map(p=>p.sound)))];return `<div class="sound-family family-${role}"><h3>${name} <span>· ${sounds.length}</span></h3><div class="palette-tokens">${sounds.slice(0,6).map(s=>`<span class="palette-token">${esc(s)}</span>`).join('')}${sounds.length>6?`<span class="palette-more">+${sounds.length-6}</span>`:''}${!sounds.length?'<span class="palette-more">Not configured</span>':''}</div></div>`}).join('')}</div><div class="position-map"><h3>Four independent positions</h3>${Object.entries(posNames).map(([pos,name])=>`<div class="position-row"><span>${name}</span><span>${(cfg.rules['SF|'+pos]||[]).filter(r=>r.weight>0&&cfg.allowedForms.includes(r.value)).map(r=>({O:'V',AL:'VK',MI:'CV',RUN:'CVK'})[r.value]).join(' · ')||'None enabled'}</span></div>`).join('')}</div>`}

function drawLabResults(errors=[]){drawEnhancedResults(errors);}
function bindLab(){bindAssignmentWeights();
 for(const id of ['rulePosition','ruleForm','ruleLevel','ruleCode'])if($(id))$(id).onchange=e=>{if(!canLeaveEditor()){e.target.value=({rulePosition,ruleForm,ruleLevel,ruleCode})[id];return;}if(id==='rulePosition')rulePosition=e.target.value;if(id==='ruleForm')ruleForm=e.target.value;if(id==='ruleLevel')ruleLevel=e.target.value;if(id==='ruleCode')ruleCode=e.target.value;drawLab();$(id)?.focus()};
 bindFrequencySave();
 if($('labMethod'))$('labMethod').onchange=async e=>{
  const method=e.target.value;
  try{await updateLanguage(owner=>{owner.lab.method=method;});}
  catch(error){e.target.value=config().method;toast(error.message);}
  if($('hybridFields'))$('hybridFields').hidden=!['hybrid','random'].includes(e.target.value);
 };
 if($('labGenerateForm'))$('labGenerateForm').onsubmit=runLabGeneration;
}
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.labPage){labPage=b.dataset.labPage;drawLab();const group=b.parentElement?.getAttribute('aria-label');const candidates=[...$('view').querySelectorAll('[data-lab-page]')].filter(el=>el.dataset.labPage===b.dataset.labPage);(candidates.find(el=>el.parentElement.getAttribute('aria-label')===group)||candidates[0])?.focus()}if(b.dataset.saveMorph!==undefined){const r=labResults[+b.dataset.saveMorph];openWord(null,r.text||r.phonetic);wordSourceResultId=r.id;$('ipa').value=r.phonetic;mountAssignmentShape($('wordDialog'),'dictionary',r);$('wordNotes').value='Morphology: '+r.syllables.map(s=>s.phonetic).join(' · ')+'\nMethod: '+(r.method||'three')+'\nSeed: '+labResults.seed;rememberDialog($('wordDialog'));}},true);

// Upgrade saved languages on load so exports immediately include all four positions.
for(const language of state.languages)if(language.lab)Morphology.complete(language.lab);

/* Distributed editors share the existing lab.rules and its 0–10 semantics. */
function frequencyExplanation(){return '<p class="hint">0 excludes a choice; 10 always admits it to a draw. Intermediate values are chances out of 10, not percentages of final output. Position and pattern settings are independent. Save explicitly to apply language defaults.</p>';}
function generationSettingsOverview(){const cfg=config();return `<section class="card"><h2>Generation overview</h2><p class="muted">One shared configuration. Edit each setting alongside its sound or syllable inventory.</p><div class="generation-settings-links"><button type="button" data-sound-generation-patterns><span class="generation-area-mark">CV</span><strong>Syllable patterns</strong><small>Availability and positional preferences</small><span>Edit settings →</span></button>${Object.entries({C:'Onset',V:'Nucleus',K:'Coda',T:'Tone'}).map(([role,name])=>`<button type="button" data-frequency-role="${role}"><span class="generation-area-mark">${role}</span><strong>${name}</strong><small>${Morphology.codes.filter(c=>c.endsWith(role)).reduce((n,c)=>n+cfg.inventory[c].length,0)} inventory entries</small><span>Edit settings →</span></button>`).join('')}</div><details><summary>Enabled syllable patterns by position</summary>${Object.entries(posNames).map(([pos,label])=>`<p>${label}: ${(cfg.rules['SF|'+pos]||[]).filter(r=>r.weight>0&&cfg.allowedForms.includes(r.value)).map(r=>esc(formNames[r.value])).join(', ')||'None enabled — review in Phonology'}</p>`).join('')}</details>${generationContextSummary(cfg)}<p class="hint">Morpheme type and word-class assignment weights remain separate: they classify existing forms and do not alter generation.</p></section>`;}
function phonologyFrequencyPanel(code) {
 const cfg=config(), role=code?.at(-1);
 const forms=cfg.allowedForms.filter(form=>!role||role==='T'||Morphology.forms[form].includes(role));
 if(code&&!forms.includes(ruleForm))ruleForm=forms[0];
 if(code&&!forms.length)return `<section class="card ph-empty"><h3>No matching syllable pattern</h3><p>Make a syllable pattern with ${inventoryRoles[role].toLowerCase()} available before setting its frequencies.</p><button type="button" data-sound-page="patterns" data-pattern-availability>Choose syllable patterns</button></section>`;
 const sizeKey=code&&role!=='T'?role+' Formation|'+ruleForm+'|'+rulePosition:null;
 const soundKey=code?code+'|'+ruleForm+'|'+rulePosition:'SF|'+rulePosition;
 return `<section id="soundFrequencyPanel" class="ph-editor" aria-labelledby="soundFrequencyTitle">
  <form id="weightsForm" aria-labelledby="soundFrequencyTitle">
   <header class="ph-editorhead"><div><h3 id="soundFrequencyTitle">${code?inventoryRoles[role]:'Syllable pattern'} preferences</h3><span data-frequency-status role="status">Saved settings shown</span></div><div class="ph-editoractions"><button type="reset">Discard changes</button><button type="submit" class="primary">Save changes</button></div></header>
   <p data-frequency-error class="ph-error" role="alert" tabindex="-1" hidden></p>
   <div class="ph-context"><label>Syllable position<select id="soundFrequencyPosition">${options(posNames,rulePosition)}</select></label>${code?`<label>Syllable pattern<select id="soundFrequencyForm">${options(Object.fromEntries(forms.map(form=>[form,formNames[form]])),ruleForm)}</select></label>`:''}<p>Editing one context. Other positions${code?' and patterns':''} keep their own settings.</p></div>
   <details class="ph-change-review" data-frequency-review hidden><summary>Review changes</summary><ul></ul></details>
   <div class="ph-rulelayout ${sizeKey?'':'ph-withoutsize'}">
    ${sizeKey?`<section class="ph-sizecard"><span class="ph-kicker">FORMATION</span><h4>Component size</h4><p>Choose which sizes may be drawn. A cluster size needs entries in its matching category.</p>${frequencyEditorRows(sizeKey,'Formation sizes')}<p class="ph-smallnote">0 excludes a size. 10 always admits it to a draw.</p></section>`:''}
    <section class="ph-soundcard"><header><div><span class="ph-kicker">${code?'REALIZATION':'STRUCTURE'}</span><h4>${code?esc(codeNames[code]):'Syllable patterns'}</h4></div><span class="ph-entrycount">${(cfg.rules[soundKey]||[]).length} choices</span></header>
     ${code?'<label class="ph-search">Filter sounds<input type="search" data-frequency-filter data-view-only autocomplete="off" spellcheck="false" placeholder="Find a sound or sequence…"></label><p class="ph-filterstatus" data-frequency-filter-status role="status"></p>':'<p class="ph-smallnote">Unavailable patterns keep their preferences. Enable them in Availability to include them in generation.</p>'}
     <div data-frequency-sounds>${frequencyEditorRows(soundKey,code?'Sound frequencies':'Pattern frequencies')}</div>
     <p data-frequency-no-matches class="ph-smallnote" hidden>No matching sounds. Clear the filter to see all entries.</p>
    </section>
   </div>
   <details class="ph-explanation"><summary>Understanding the 0–10 frequency scale</summary>${frequencyExplanation()}</details>
  </form>
 </section>`;
}
function frequencyEditorRows(key,title) {
 const rows=config().rules[key]||[];
 return `<fieldset class="ph-frequency-list"><legend>${esc(title)}</legend>${rows.length?rows.map((row,index)=>{
  const unavailable=key.startsWith('SF|')&&!config().allowedForms.includes(row.value);
  const label=key.startsWith('SF|')?formNames[row.value]:key.includes(' Formation|')?codeNames[row.value]:row.value;
  return `<label class="ph-frequency-row"><span><strong>${esc(label||row.value)}</strong><small>${unavailable?'Unavailable pattern':row.weight===0?'Excluded':row.weight===10?'Always admitted':'Admission frequency'}</small></span><span class="ph-frequency-value"><input type="number" min="0" max="10" step="1" required value="${row.weight}" data-weight="${esc(key)}" data-row="${index}" ${unavailable?'disabled':''} aria-label="Frequency for ${esc(label||row.value)}"><span>/ 10</span></span></label>`;
 }).join(''):'<p class="ph-smallnote">No saved entries in this category. Add them in Inventory, then return here.</p><button type="button" data-sound-workspace="inventory">Open inventory</button>'}</fieldset>`;
}
function bindFrequencyEditor() {
 const form=$('weightsForm');if(!form?.querySelector('[data-frequency-status]'))return;
 const filter=form.querySelector('[data-frequency-filter]'), review=form.querySelector('[data-frequency-review]');
 const update=()=>{
  const changed=[...form.querySelectorAll('[data-weight]:not(:disabled)')].filter(input=>input.value!==input.defaultValue);
  form.querySelector('[data-frequency-status]').textContent=changed.length?changed.length+' unsaved '+(changed.length===1?'change':'changes'):'Saved settings shown';
  review.hidden=!changed.length;review.querySelector('summary').textContent='Review '+changed.length+' '+(changed.length===1?'change':'changes');
  const list=review.querySelector('ul');list.replaceChildren();
  for(const input of form.querySelectorAll('[data-weight]')) {
   if(!input.disabled)input.closest('label').querySelector('small').textContent=input.value==='0'?'Excluded':input.value==='10'?'Always admitted':'Admission frequency';
  }
  for(const input of changed) {
   const item=document.createElement('li');item.textContent=input.closest('label').querySelector('strong').textContent+': '+input.defaultValue+' → '+input.value+' / 10';list.append(item);
  }
 };
 const applyFilter=()=>{
  if(!filter)return;const query=filter.value.trim().normalize('NFC').toLocaleLowerCase(),rows=[...form.querySelectorAll('[data-frequency-sounds] .ph-frequency-row')];let visible=0;
  for(const row of rows){row.hidden=!row.querySelector('strong').textContent.normalize('NFC').toLocaleLowerCase().includes(query);if(!row.hidden)visible++;}
  form.querySelector('[data-frequency-filter-status]').textContent=query?visible+' of '+rows.length+' sounds shown':'';
  form.querySelector('[data-frequency-no-matches]').hidden=!query||!!visible;
 };
 if(filter)filter.addEventListener('input',applyFilter);
 form.addEventListener('input',update);
 form.addEventListener('reset',()=>requestAnimationFrame(()=>{const error=form.querySelector('[data-frequency-error]');if(error)error.hidden=true;update();applyFilter();}));
 form.addEventListener('invalid',()=>{if(filter){filter.value='';applyFilter();}},true);
 form.addEventListener('generation-saved',update);update();
}
function bindFrequencySave(){
 const form=$('weightsForm');if(!form)return;const ownerId=lang().id,baseline=JSON.stringify(config().rules);let busy=false;
 form.onsubmit=async event=>{event.preventDefault();if(busy)return;const error=form.querySelector('[data-frequency-error]'),button=event.submitter||form.querySelector('[type=submit]');try{if(lang().id!==ownerId||JSON.stringify(config().rules)!==baseline)throw Error('The saved configuration changed. Reopen this editor before saving.');const next=Morphology.copy(config());for(const input of form.querySelectorAll('[data-weight]:not(:disabled)')){const value=Number(input.value);if(!Number.isInteger(value)||value<0||value>10)throw Error('Use whole-number frequencies between 0 and 10.');next.rules[input.dataset.weight][Number(input.dataset.row)].weight=value;}Morphology.validate(next);busy=true;button.disabled=true;if(error)error.hidden=true;await updateLanguage(owner=>{owner.lab=next;});labResults=[];for(const input of form.querySelectorAll('[data-weight]'))input.defaultValue=String(next.rules[input.dataset.weight][Number(input.dataset.row)].weight);bindFrequencySave();if(form.dispatchEvent)form.dispatchEvent(new Event('generation-saved'));toast('Generation frequencies saved locally.');}catch(problem){if(error){error.textContent=problem.message;error.hidden=false;error.focus();}else toast(problem.message);}finally{busy=false;button.disabled=false;}};
}
function bindPhonologyFrequencies(){bindFrequencySave();bindFrequencyEditor();for(const [id,key] of [['soundFrequencyPosition','position'],['soundFrequencyForm','form']]){const input=$(id);if(input)input.onchange=()=>{if(!canLeaveEditor()){input.value=key==='position'?rulePosition:ruleForm;return;}if(key==='position')rulePosition=input.value;else ruleForm=input.value;drawSounds();$(id)?.focus();};}}
function openFrequencyRole(role){if(!Object.hasOwn(inventoryRoles,role))return;soundEditorMode='generation';tab='sounds';soundPage='chart';chartInventoryCode=inventoryGroups[role][0][0];render();$('soundFrequencyPanel')?.scrollIntoView({block:'start'});}
document.addEventListener('click',event=>{const button=event.target.closest('button');if(!button?.dataset.frequencyRole)return;if(!canLeaveEditor())return;openFrequencyRole(button.dataset.frequencyRole);});

function requireSavedFrequencyDraft(){if([...document.querySelectorAll('#weightsForm [data-weight]')].some(input=>input.value!==input.defaultValue))throw Error('Save or reset the frequency draft before saving inventory or syllable availability.');}

function generationContextSummary(cfg){return `<details><summary>Size and tone settings by pattern</summary><div class="table-wrap"><table data-table-controls="manual" data-pagination="none" aria-label="Positional generation settings"><thead><tr><th scope="col">Position</th><th scope="col">Pattern</th><th scope="col">Onset sizes</th><th scope="col">Nucleus sizes</th><th scope="col">Coda sizes</th><th scope="col">Tone choices</th></tr></thead><tbody>${Object.entries(posNames).flatMap(([position,label])=>cfg.allowedForms.map(pattern=>`<tr><td>${label}</td><td>${esc(formNames[pattern])}</td>${['C','V','K'].map(role=>`<td>${Morphology.forms[pattern].includes(role)?((cfg.rules[role+' Formation|'+pattern+'|'+position]||[]).filter(row=>row.weight>0).map(row=>esc(row.value[0])).join(', ')||'None enabled'):'Not used'}</td>`).join('')}<td>${(cfg.rules['T|'+pattern+'|'+position]||[]).filter(row=>row.weight>0).length||'No tone'}</td></tr>`)).join('')}</tbody></table></div><p class="hint">These are enabled choices, not predicted output percentages. Syllable availability and positional frequencies still determine which patterns can be drawn.</p></details>`;}

document.addEventListener('click',event=>{const button=event.target.closest('[data-sound-generation-patterns]');if(!button||!canLeaveEditor())return;tab='sounds';soundPage='patterns';soundEditorMode='generation';render();});
