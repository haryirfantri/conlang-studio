'use strict';

let semanticsPage='concepts', selectedConcept='', conceptList='all', conceptDomainFilter='', catalogCoverage='', catalogUse='',catalogReview='';
const priorityFilters={source:'active',domain:'',coverage:'',priority:''};
let prioritySelection=new Set();
let priorityLanguage='';
// Session-only browsing state, separate for each language and semantic view.
const semanticBrowsers=new Map();
let semanticBrowser;
function semanticBrowserForLanguage(){
 const id=lang().id;
 if(priorityLanguage===id)return;
 if(semanticBrowser)Object.assign(semanticBrowser,{conceptList,conceptDomainFilter,catalogCoverage,catalogUse,catalogReview,priorityFilters:{...priorityFilters},selectedConcept,semanticsPage,selection:prioritySelection});
 if(!semanticBrowsers.has(id))semanticBrowsers.set(id,{catalog:PagedTable.state(),priorities:PagedTable.state(),conceptList:'all',conceptDomainFilter:'',catalogCoverage:'',catalogUse:'',catalogReview:'',priorityFilters:{source:'active',domain:'',coverage:'',priority:''},selectedConcept:'',semanticsPage:'concepts',selection:new Set(),returnView:'concepts',returnConcept:''});
 semanticBrowser=semanticBrowsers.get(id);
 ({conceptList,conceptDomainFilter,catalogCoverage,catalogUse,catalogReview,selectedConcept,semanticsPage}=semanticBrowser);
 Object.assign(priorityFilters,semanticBrowser.priorityFilters);
 prioritySelection=semanticBrowser.selection;priorityLanguage=id;
}
function semanticRows(rows,kind){
 const priority=kind==='priorities',state=semanticBrowser[priority?'priorities':'catalog'];
 const values=c=>priority?[c.label,Semantics.sourceLabels[c.source],vocabularyStage[c.tier],conceptPriorityLabels[c.priority],coverageLabel(c)]:[c.label,c.domain,Semantics.sourceLabels[c.source],Semantics.designOnly(c)?'—':coverageLabel(c),[c.definition,c.function,c.scope].filter(Boolean).join(' ')];
 return PagedTable.page(rows.map(c=>({record:c,values:values(c),sortValues:priority?[c.label,Semantics.sourceLabels[c.source],c.tier,c.priority||4,coverageLabel(c)]:values(c)})),state);
}
function semanticSearch(kind,result,total){
 const state=semanticBrowser[kind],columns=kind==='catalog'?['Concept','Domain','Source','Coverage','Definition or function']:['Concept','Source','Stage','Priority','Coverage'];
 return `<form data-sem-search="${kind}" class="section-gap"><div class="semantic-search"><label>Search all matching concepts<input name="search" type="search" value="${esc(state.search)}" placeholder="Concept, definition, source…"></label><button type="submit">Search</button></div><details class="section-gap"><summary>Search individual columns</summary><div class="fields section-gap">${columns.map((name,i)=>`<label>${name}<input name="column-${i}" type="search" value="${esc(state.filters[i]||'')}" placeholder="Filter ${esc(name.toLowerCase())}"></label>`).join('')}</div><button type="submit">Apply column searches</button></details></form><p class="hint" role="status" aria-live="polite">${result.total?`${result.start+1}–${result.end} of ${result.total}`:'0'} matching concepts · ${total} in this view. Search and sort apply across every page.</p>`;
}
function semanticHeaders(kind,names){
 const state=semanticBrowser[kind];
 return names.map((name,i)=>`<th scope="col" aria-sort="${state.sort===i?(state.direction===1?'ascending':'descending'):'none'}"><button type="button" data-sem-sort="${i}" data-sem-kind="${kind}" aria-label="Sort by ${name}${state.sort===i?(state.direction===1?', ascending':', descending'):''}">${name}${state.sort===i?(state.direction===1?' ↑':' ↓'):''}</button></th>`).join('');
}
function semanticPagination(kind,result){
 return TablePagination.markup(kind==='catalog'?'Catalog':'Priorities',result,semanticBrowser[kind].size,kind)+(result.total?'':`<p class="muted">${result.available?'No matching concepts. Adjust the filters or searches.':'No concepts available in this view. Choose another concept list.'}</p>`);
}
const conceptPriorityLabels={1:'High',2:'Normal',3:'Low',0:'Skip'};
const coverageLabel=c=>c.lexicon.length?'Lexicon linked':c.bank.length?'Bank only':'Missing';
const conceptOption=(value,label,selected=false)=>`<option value="${esc(value)}" ${selected?'selected':''}>${esc(label)}</option>`;
const conceptButton=(id,label)=>`<button type="button" data-sem-concept="${esc(id)}">${esc(label)}</button>`;
const conceptAttribution=`<p class="hint spaced">Canonical catalog based on the supplied Studio Catalog workbook and approved semantic additions. The workbook credits Cross-cultural Conceptual Ontology v2.0; external redistribution terms remain under review.</p>`;

const coverageStatuses=['Lexicon linked','Bank only','Missing'];
const conceptSourceOptions=[
 ['all','Shared catalog and custom concepts'],['core','Core prompts'],['active','Active for this language'],
 ['catalogLexical','Lexical concepts'],['catalogGrammar','Grammatical concepts'],['catalogReference','Design references'],
 ['custom','Custom concepts']
];
const catalogPoolOptions=[['lexicalCore','Lexical Core · 95 prompts'],['grammarCore','Grammar Core · 11 prompts']];
function poolOption([key,label]){
 return `<label class="row"><input type="checkbox" class="list-check" data-sem-source="${key}" ${Semantics.activeSources(lang()).includes(key)?'checked':''}> ${label}</label>`;
}

const domainOptions=[['','All domains'],...Semantics.domains.map(domain=>[domain,domain])];
const coverageOptions=[['','Any coverage'],...coverageStatuses.map(status=>[status,status])];
function filterConcepts(rows,{source,domain,coverage,priority='',use=''}){
 return rows.filter(c=>(source==='all'?!Semantics.designOnly(c)
  :source==='core'?c.core:source==='active'?c.active:c.source===source)
  &&(!domain||c.domain===domain)&&(!coverage||!Semantics.designOnly(c)&&coverageLabel(c)===coverage)
  &&(!use||c.uses?.includes(use))&&(priority===''||c.priority===+priority));
}
function drawSemantics(){
 semanticBrowserForLanguage();

 const rows=Semantics.coverage(lang());
 const concept=rows.find(c=>c.id===selectedConcept);
 const page=semanticsPage==='details'&&!concept?'concepts':semanticsPage;
 const nav=[['concepts','Concepts'],['priorities','Priorities & coverage'],['details','Concept details']];
 $('view').innerHTML=heading('ORGANIZE MEANING','Semantics',
  'Explore concepts, plan vocabulary, and see how individual senses express each concept.',
  '<button class="primary" data-sem-action="add">＋ Add custom concept</button>')+
  `<div class="toolbar lab-tabs" role="group" aria-label="Semantics views">${nav.map(([id,label])=>
   `<button data-sem-page="${id}" class="${page===id?'primary':'ghost'}" aria-pressed="${page===id}" ${id==='details'&&!concept?'disabled':''}>${label}</button>`
  ).join('')}</div>`+
  (page==='details'?`<button type="button" data-sem-return class="section-gap">← Back to ${semanticBrowser.returnView==='priorities'?'priorities & coverage':'concept catalog'}</button>`+conceptDetails(concept,rows):page==='priorities'?conceptPriorities(rows):conceptCatalog(rows));
 refreshPrioritySelection();
}

function conceptCatalog(rows){
 const filtered=filterConcepts(rows,{source:conceptList,domain:conceptDomainFilter,coverage:catalogCoverage,use:catalogUse}).filter(c=>{if(!catalogReview)return true;if(Semantics.designOnly(c))return false;const profile=Semantics.suggestionProfile(lang(),c);return catalogReview==='reviewed'?profile.reviewed&&profile.combinations.length:catalogReview==='unreviewed'?!profile.reviewed:profile.reviewed&&!profile.combinations.length;});
 const result=semanticRows(filtered,'catalog'),shown=result.rows.map(row=>row.record);
 const uses=[...new Set(rows.flatMap(c=>c.uses||[]))].sort();
 return `<section class="card">
  <h2>Concept catalog</h2>
  <p class="muted">Browse shared concepts by role, domain, or what you want to express. Open a concept to see how this language expresses it.</p>
  <details class="semantic-filter-panel" data-sem-filter-panel="catalog" ${semanticBrowser.catalogFilterOpen?'open':''}><summary>Catalog filters${[conceptList!=='all',conceptDomainFilter,catalogCoverage,catalogUse,catalogReview].filter(Boolean).length?' · active':''}</summary><div class="fields section-gap">
   ${workflowSelect('Concept list','semConceptList',conceptSourceOptions,conceptList)}
   ${workflowSelect('Domain','semConceptDomain',domainOptions,conceptDomainFilter)}
   ${workflowSelect('Coverage','semCatalogCoverage',coverageOptions,catalogCoverage)}
   ${workflowSelect('Typical use','semCatalogUse',[['','Any use'],...uses.map(use=>[use,use])],catalogUse)}
   ${workflowSelect('Suggestion review','semCatalogReview',[['','Any review status'],['reviewed','Reviewed combinations available'],['unreviewed','Needs suggestion review'],['disabled','Automatic proposals disabled']],catalogReview)}
  </div>
  </details>
  <details class="section-gap"><summary>Catalog sources and suggestion review</summary>${conceptAttribution}<p class="hint">${rows.filter(c=>!Semantics.designOnly(c)&&Semantics.suggestionProfile(lang(),c).reviewed&&Semantics.suggestionProfile(lang(),c).combinations.length).length} of ${rows.filter(c=>!Semantics.designOnly(c)).length} selectable concepts have reviewed, nonempty suggestion combinations for this language. Other concepts remain available for manual linking and configuration. These are proposal preferences, not universal linguistic rules.</p></details>
  ${semanticSearch('catalog',result,filtered.length)}
  ${semanticPagination('catalog',result)}
  <div class="table-wrap"><table class="semantic-table" data-table-controls="manual" data-pagination="owned" aria-label="Concept catalog"><thead><tr>${semanticHeaders('catalog',['Concept','Domain','Source','Coverage','Definition or function'])}<th scope="col">Actions</th></tr></thead>
   <tbody>${shown.map(c=>`<tr><td><span class="concept-label">${esc(c.label)}</span><span class="semantic-mobile-open">${conceptButton(c.id,'Open concept')}</span></td><td>${esc(c.domain)}</td>
    <td>${Semantics.sourceLabels[c.source]}${c.active?'':'<br><span class="hint">Inactive for this language</span>'}</td>
    <td>${Semantics.designOnly(c)?'—':coverageLabel(c)}</td><td>${esc(c.definition||c.function)}${c.scope?`<p class="hint">${esc(c.scope)}</p>`:''}</td>
    <td>${conceptButton(c.id,'Open concept')}</td></tr>`).join('')}</tbody>
  </table></div>
 </section>`;
}

function conceptPriorities(rows){
 const cfg=Semantics.settings(lang()), active=rows.filter(c=>c.active);
 const statuses=coverageStatuses, filtered=filterConcepts(rows,priorityFilters).filter(c=>!Semantics.designOnly(c));
 const result=semanticRows(filtered,'priorities'),shown=result.rows.map(row=>row.record);
 const stats=statuses.map(status=>[status,active.filter(c=>coverageLabel(c)===status).length]);
 const grammar=active.filter(Semantics.grammarConcept);
 const grammarStats=statuses.map(status=>grammar.filter(c=>coverageLabel(c)===status).length+' '+status.toLowerCase());
 return `<section class="card">
  <h2>Priorities & coverage</h2>
  <p class="muted">${active.length} active concepts in ${esc(lang().name)}. Coverage follows links on individual senses. Bank-only coverage includes concepts expressed by bound morphemes, such as prefixes and suffixes. Open a concept to create a word with that concept attached or link an existing sense.</p>
  <div class="concept-stats">${stats.map(([label,count])=>`<div><strong>${count}</strong><span>${label}</span></div>`).join('')}</div>
  <p class="hint">${active.filter(c=>Semantics.suggestionProfile(lang(),c).reviewed).length} of ${active.length} active concepts have reviewed suggestion combinations. Unreviewed concepts remain available for manual linking.</p>
  <p class="hint"><strong>Active grammatical concepts</strong> · ${grammarStats.join(' · ')}</p>
  <div class="fields section-gap">
   <div><label for="vocabularyMode">Meaning suggestion method</label>
    <select id="vocabularyMode">${conceptOption('priority','Priority · earliest stage',cfg.mode==='priority')}${conceptOption('random','Random · all eligible stages',cfg.mode==='random')}</select>
    <label class="row spaced"><input type="checkbox" class="list-check" id="vocabularyCovered" ${cfg.allowCovered?'checked':''}> Allow suggestions for covered or matching concepts</label></div>
   <fieldset><legend>Active concept lists</legend>
    ${catalogPoolOptions.map(poolOption).join('')}
    <p class="hint">Enable either optional Core set. Add individual workbook concepts from their detail pages to count them toward coverage and make them eligible for suggestions.</p>
   </fieldset>
  </div>
  <p class="hint spaced">Priority mode uses the earliest eligible stage, then High, Normal, and Low. Skip removes a concept from suggestions in either mode. Bank and lexicon links reserve concepts. An exact gloss match can also reserve a concept while it is awaiting a link.</p>
  <div class="fields section-gap">
   ${workflowSelect('Concept list','semPrioritySource',conceptSourceOptions,priorityFilters.source)}
   ${workflowSelect('Domain','semPriorityDomain',domainOptions,priorityFilters.domain)}
   ${workflowSelect('Coverage','semPriorityCoverage',coverageOptions,priorityFilters.coverage)}
   ${workflowSelect('Priority','semPriorityLevel',[['','Any priority'],...[1,2,3,0].map(n=>[n,conceptPriorityLabels[n]])],priorityFilters.priority)}
  </div>
  ${semanticSearch('priorities',result,filtered.length)}
  ${semanticPagination('priorities',result)}
  <div class="toolbar spaced">
   <label class="row"><input type="checkbox" id="semSelectVisible" class="list-check" ${shown.length?'':'disabled'}> Select this page</label>
   <button type="button" id="semClearSelection" ${prioritySelection.size?'':'disabled'}>Clear selection</button>
   <button type="button" id="semSetPriority" ${prioritySelection.size?'':'disabled'}>Set priority for all selected</button>
   <span id="semSelectionCount" class="hint" role="status"></span>
  </div>
  <div class="table-wrap"><table id="semPrioritiesTable" class="semantic-table semantic-priorities" data-table-controls="manual" data-pagination="owned" aria-label="Concept priorities and coverage"><thead><tr><th scope="col"><span class="visually-hidden">Select</span></th>${semanticHeaders('priorities',['Concept','Source','Stage','Priority','Coverage'])}<th scope="col">Actions</th></tr></thead>
   <tbody>${shown.map(c=>`<tr><td><input class="list-check" type="checkbox" data-sem-select="${esc(c.id)}" aria-label="Select ${esc(c.label)}" ${prioritySelection.has(c.id)?'checked':''}></td><td><span class="concept-label">${esc(c.label)}</span><span class="semantic-mobile-open">${conceptButton(c.id,'Open concept')}</span></td><td>${Semantics.sourceLabels[c.source]}</td>
    <td data-sort-value="${c.tier}">${vocabularyStage[c.tier]}</td>
    <td data-sort-value="${c.priority||4}"><select data-concept-priority="${esc(c.id)}" aria-label="Priority for ${esc(c.label)}">${[1,2,3,0].map(n=>conceptOption(n,conceptPriorityLabels[n],n===c.priority)).join('')}</select></td>
    <td>${coverageLabel(c)}${c.possible.length?`<br><span class="hint">${c.possible.length} possible ${c.possible.length===1?'match':'matches'}</span>`:''}</td>
    <td>${conceptButton(c.id,'Open concept')}</td></tr>`).join('')}</tbody>
  </table></div>
 </section>`;
}

function conceptSenseButton(kind,record,sense,label='Open sense'){
 return `<button type="button" data-sem-sense="${esc(sense.id)}" data-kind="${kind}" data-record="${esc(record.id)}">${label}</button>`;
}

function conceptSenseTable(concept){
 const rows=['lexicon','bank'].flatMap(kind=>concept[kind].flatMap(record=>Semantics.senses(record)
  .filter(s=>s.conceptId===concept.id).map(sense=>({kind,record,sense}))));
 if(!rows.length)return '<p class="muted">No linked senses for this concept yet.</p>';
 return `<div class="table-wrap"><table aria-label="Linked senses"><thead><tr><th>Form</th><th>Location</th><th>Gloss</th><th>Definition or function</th><th>Actions</th></tr></thead>
  <tbody>${rows.map(({kind,record,sense})=>`<tr><td>${esc(record.word||record.text)}</td><td>${kind==='lexicon'?'Lexicon':'Morpheme bank'}</td>
   <td>${esc(sense.gloss)}</td><td>${esc(sense.definition||sense.function||'—')}</td><td>${conceptSenseButton(kind,record,sense)}</td></tr>`).join('')}</tbody></table></div>`;
}

function conceptDetails(c,rows){
 if(Semantics.designOnly(c))return `<section class="card"><div class="eyebrow">${esc(c.role)} · ${esc(c.domain)}</div>
  <h2>${esc(c.label)}</h2><p>${esc(c.definition)}</p>
  ${c.resolveTo?conceptButton(c.resolveTo,'Open the selectable concept'):''}</section>`;
 const selected=Semantics.settings(lang()).catalogSelections?.includes(c.id);
 const workbook=c.source==='catalogLexical'||c.source==='catalogGrammar';
 const names=new Map(rows.map(concept=>[concept.id,concept.label]));
 const relations=(Semantics.settings(lang()).relations||[]).map((relation,index)=>({...relation,index}))
  .filter(({from,to})=>from===c.id||to===c.id);
 const matches=c.possible.map(({kind,id,label})=>({kind,id,label}));
 return `<section class="card">
  <div class="card-head"><div><div class="eyebrow">${Semantics.sourceLabels[c.source]} · ${esc(c.domain)}</div><h2>${esc(c.label)}</h2></div>
   ${c.source==='custom'?'<button data-sem-action="edit">Edit concept</button>':''}</div>
  <dl class="concept-facts">
   <div><dt>Starter gloss</dt><dd>${esc(c.gloss)}</dd></div>
   ${c.pos?`<div><dt>Suggested word class</dt><dd>${esc(c.pos)}</dd></div>`:''}
   ${c.subdomain?`<div><dt>Subdomain</dt><dd>${esc(c.subdomain)}</dd></div>`:''}
   ${c.uses?.length?`<div class="full"><dt>Typical use</dt><dd>${esc(c.uses.join(' · '))}</dd></div>`:''}
   <div><dt>Coverage</dt><dd>${coverageLabel(c)}</dd></div>
   ${c.definition?`<div class="full"><dt>Definition</dt><dd>${esc(c.definition)}</dd></div>`:''}
   ${c.function&&c.function!==c.definition?`<div class="full"><dt>Grammatical function</dt><dd>${esc(c.function)}</dd></div>`:''}
   ${c.scope?`<div class="full"><dt>Scope notes</dt><dd>${esc(c.scope)}</dd></div>`:''}
  </dl>
  ${c.relatedSource?`<p>Related catalog concept · ${conceptButton(c.relatedSource,names.get(c.relatedSource)||c.relatedSource)}</p>`:''}
  <div class="toolbar spaced">${workbook?`<button data-sem-action="toggle-active">${selected?'Remove individual activation':'Include in active concepts'}</button>`:''}
   <button class="primary" data-sem-action="new-word">＋ Create Lexicon word</button>
   <button data-sem-action="new-bank">＋ Create morpheme</button><button data-sem-action="link">Link existing sense</button></div>
 </section>
 ${suggestionCombinationsPanel(c)}
 <section class="card section-gap"><h2>Linked senses in ${esc(lang().name)}</h2>
  ${conceptSenseTable(c)}
  ${matches.length?`<p class="hint spaced">Possible gloss matches · ${matches.map(({kind,label})=>esc(label)+(kind==='bank'?' (bank)':'')).join(', ')}. Review them with Link existing sense.</p>`:''}
 </section>
 <section class="card section-gap">
  <div class="card-head"><h2>Concept relationships</h2><button data-sem-action="add-relation">＋ Add relationship</button></div>
  ${relations.length?`<div class="table-wrap"><table aria-label="Concept relationships"><thead><tr><th>Relationship</th><th>Concept</th><th>Actions</th></tr></thead>
   <tbody>${relations.map(({from,to,kind,index})=>{
    const other=from===c.id?to:from;
    return `<tr><td>${kind==='related'?'Related':from===c.id?'Broader':'Narrower'}</td><td>${conceptButton(other,names.get(other))}</td>
     <td><button data-sem-relation-remove="${index}" aria-label="Remove relationship with ${esc(names.get(other))}">Remove</button></td></tr>`;
   }).join('')}</tbody></table></div>`:'<p class="muted">No relationships recorded for this concept.</p>'}
 </section>`;
}

function semanticsDialog(title,fields,submitLabel,onSave){
 const owner=lang().id,trigger=document.activeElement;
 if(!$('conceptDialog'))document.body.insertAdjacentHTML('beforeend','<dialog id="conceptDialog" aria-labelledby="conceptDialogTitle"></dialog>');
 const dialog=$('conceptDialog');
 dialog.innerHTML=`<form id="conceptForm"><h2 id="conceptDialogTitle">${title}</h2>${fields}
  <div class="actions"><button type="button" id="cancelConcept">Cancel</button><button class="primary">${submitLabel}</button></div></form>`;
 $('conceptForm').onsubmit=async e=>{
  e.preventDefault();
  try{
   if(owner!==lang().id)throw Error('The language changed. Reopen this dialog.');
   const message=await onSave();
   dialog.close();
   render();
   restoreActionFocus(trigger);
   toast(message||(submitLabel==='Link sense'?'Sense linked':submitLabel==='Save relationship'?'Relationship saved':'Concept saved'));
  }catch(error){showEditorError(error.message,dialog);}
 };
 showProtectedDialog(dialog,$('cancelConcept'));
}

function suggestionCombinationsPanel(c){
 const profile=Semantics.suggestionProfile(lang(),c);
 return `<section class="card section-gap"><div class="card-head"><h2>Suggestion combinations</h2><button data-sem-action="edit-combinations">Edit for this language</button></div>
 <p class="hint">${profile.overridden?'Language override':profile.reviewed?'Reviewed starter':'Not reviewed'} · Preferences for future proposals. Manual entries remain unrestricted. Form frequencies rank compatible combinations only.</p>
 ${profile.combinations.length?`<div class="table-wrap" tabindex="0" role="region" aria-label="Suggestion combinations"><table aria-label="Compatible suggestion combinations" data-table-controls="manual"><thead><tr><th>Morpheme type</th><th>Word class</th><th>Contribution</th></tr></thead><tbody>${profile.combinations.map(row=>`<tr><td>${esc(row.type)}</td><td>${esc(row.pos)}</td><td>${esc(row.contribution)}</td></tr>`).join('')}</tbody></table></div>`:'<p>No automatic proposals. Forms remain meaning drafts until you configure a combination or assign meaning manually.</p>'}
 <p class="hint">Bound affixes default to no lexical word class. “Other” is available manually; automatic use requires an explicit language override.</p></section>`;
}
function combinationRow(row={type:'root',pos:'noun',contribution:''}){
 return `<fieldset data-combination data-combination-id="${esc(row.id||uid())}" class="section-gap"><legend>Compatible combination</legend><div class="fields"><label>Morpheme type<select data-combination-type>${['root','prefix','suffix','particle','other'].map(t=>conceptOption(t,t,t===row.type)).join('')}</select></label><label>Word class · use “not applicable” for bound forms<input data-combination-pos list="lexicalPosHints" required maxlength="80" value="${esc(row.pos)}"></label><label class="full">Contribution / realization notes<textarea data-combination-contribution maxlength="6000">${esc(row.contribution)}</textarea></label></div><button type="button" data-remove-combination>Remove combination</button></fieldset>`;
}
function openSuggestionCombinations(concept){
 const profile=Semantics.suggestionProfile(lang(),concept);
 semanticsDialog('Suggestion combinations · '+esc(concept.label),`<p>Set compatible realizations for ${esc(lang().name)}. Empty the list to disable automatic suggestions for this concept. Distinct contribution notes can describe different realizations with the same type and class. The selected contribution is previewed and saved as suggestion origin; it does not replace your definition or grammatical function. Saved entries and concept meanings stay intact.</p><div id="combinationRows">${profile.combinations.map(combinationRow).join('')}</div><div class="toolbar spaced"><button type="button" id="addCombination">Add combination</button><button type="button" id="restoreCombinations">Use catalog starters</button></div><p id="combinationStatus" role="status" class="hint"></p>`, 'Save combinations',async()=>{
  const cfg=clone(Semantics.settings(lang()));
  if($('combinationRows').dataset.restore==='true'){if(cfg.suggestionProfiles)delete cfg.suggestionProfiles[concept.id];}
  else{cfg.suggestionProfiles??={};Object.defineProperty(cfg.suggestionProfiles,concept.id,{value:[...$('combinationRows').querySelectorAll('[data-combination]')].map(row=>({id:row.dataset.combinationId,type:row.querySelector('[data-combination-type]').value,pos:row.querySelector('[data-combination-pos]').value.trim(),contribution:row.querySelector('[data-combination-contribution]').value.trim()})),enumerable:true,writable:true,configurable:true});}
  await persistVocabulary(cfg);return 'Suggestion combinations saved';
 });
 $('addCombination').onclick=()=>{const box=$('combinationRows');if(box.children.length>=50)return;box.dataset.restore='false';box.insertAdjacentHTML('beforeend',combinationRow());box.lastElementChild.querySelector('select').focus();};
 $('restoreCombinations').onclick=()=>{const language={...lang(),vocabulary:{...Semantics.settings(lang()),suggestionProfiles:{}}};$('combinationRows').innerHTML=Semantics.suggestionProfile(language,concept).combinations.map(combinationRow).join('');$('combinationRows').dataset.restore='true';$('combinationStatus').textContent='Catalog starters restored in this preview. Save to apply.';};
 $('combinationRows').oninput=()=>{$('combinationRows').dataset.restore='false';};
 $('combinationRows').onclick=event=>{const button=event.target.closest('[data-remove-combination]');if(button){button.closest('fieldset').remove();$('combinationRows').dataset.restore='false';$('addCombination').focus();}};
}

function openConceptEditor(concept){
 const c=concept||{id:'custom-'+uid(),label:'',gloss:'',pos:'noun',definition:'',function:'',tier:3,source:'custom',domain:'General',scope:''};
 semanticsDialog(concept?'Edit custom concept':'Add custom concept',`
  <div class="fields">
   <label>Concept label *<input id="conceptLabel" required maxlength="200" value="${esc(c.label)}"></label>
   <label>Starter gloss / equivalent *<input id="conceptGloss" required maxlength="400" value="${esc(c.gloss)}"></label>
   <div><label for="conceptPos">Suggested word class *</label>${posInput('conceptPos',c.pos)}</div>
   <label>Domain<select id="conceptDomain">${Semantics.domains.map(domain=>conceptOption(domain,domain,domain===c.domain)).join('')}</select></label>
   <label>Vocabulary stage<select id="conceptTier">${Object.entries(vocabularyStage).map(([n,label])=>conceptOption(n,label,+n===c.tier)).join('')}</select></label>
   <label class="full">Starter definition<textarea id="conceptDefinition" maxlength="6000">${esc(c.definition)}</textarea></label>
   <label class="full">Grammatical function<textarea id="conceptFunction" maxlength="6000">${esc(c.function)}</textarea></label>
   <label class="full">Scope notes<textarea id="conceptScope" maxlength="6000">${esc(c.scope||'')}</textarea></label>
  </div><p class="hint">Concept edits apply to future suggestions. Sense wording can be edited in the Lexicon or Morpheme bank.</p>`,
  'Save concept',async ()=>{
   const cfg=clone(Semantics.settings(lang())), value=id=>$(id).value.trim();
   const next={...c,label:value('conceptLabel'),gloss:value('conceptGloss'),pos:value('conceptPos'),
    domain:value('conceptDomain'),tier:+value('conceptTier'),definition:value('conceptDefinition'),
    function:value('conceptFunction'),scope:value('conceptScope')};
   const index=cfg.custom.findIndex(item=>item.id===c.id);
   if(index<0)cfg.custom.push(next);else cfg.custom[index]=next;
   await persistVocabulary(cfg);
   selectedConcept=c.id;
   semanticsPage='details';
  });
}

function openConceptLink(concept){
 const options=[['lexicon',lang().words],['bank',lang().studio?.bank||[]]].flatMap(([kind,entries])=>
  entries.flatMap(record=>Semantics.senses(record).filter(sense=>!sense.conceptId)
   .map(sense=>({kind,recordId:record.id,senseId:sense.id,gloss:sense.gloss,form:record.word||record.text}))));
 if(!options.length)throw Error('Create a word or morpheme, or add an unlinked sense to an existing entry.');
 const matching=gloss=>gloss.trim().normalize('NFC').toLowerCase()===concept.gloss.trim().normalize('NFC').toLowerCase();
 options.sort((a,b)=>Number(matching(b.gloss))-Number(matching(a.gloss))||a.form.localeCompare(b.form));
 semanticsDialog('Link existing sense',`<p>Link an existing sense to <strong>${esc(concept.label)}</strong>. Its gloss, definition and examples stay intact.</p>
  <label for="semLinkTarget">Unlinked sense</label>${searchablePicker('unlinked senses',`<select id="semLinkTarget" required>${conceptOption('','Choose a sense…')}${options.map((item,i)=>
   conceptOption(i,`${item.form} · ${item.gloss} · ${item.kind==='lexicon'?'Lexicon':'Morpheme bank'}`)).join('')}</select>`)}`,
  'Link sense',()=>commitLexicalChange(Semantics.planSenseLink(lang(),{...options[+$('semLinkTarget').value],conceptId:concept.id})));
}

function openConceptRelation(concept){
 const options=Semantics.linkableCatalog(lang()).filter(c=>c.id!==concept.id).sort((a,b)=>a.label.localeCompare(b.label));
 semanticsDialog('Add concept relationship',`
  <p>Choose how the other concept relates to <strong>${esc(concept.label)}</strong>.</p>
  <label>Relationship<select id="semRelationKind">${conceptOption('broader','Broader concept')}${conceptOption('narrower','Narrower concept')}${conceptOption('related','Related concept')}</select></label>
  <label>Other concept<select id="semRelationTarget" required>${conceptOption('','Choose a concept…')}${options.map(c=>conceptOption(c.id,c.label+' · '+Semantics.sourceLabels[c.source])).join('')}</select></label>`,
  'Save relationship',async ()=>{
   const cfg=clone(Semantics.settings(lang())), kind=$('semRelationKind').value, target=$('semRelationTarget').value;
   (cfg.relations??=[]).push(kind==='narrower'?{from:target,to:concept.id,kind:'broader'}:{from:concept.id,to:target,kind});
   await persistVocabulary(cfg);
  });
}

function openSemanticEntry(kind,record,senseId,concept){
 const bank=kind==='bank', editorId=bank?'bankSenseEditor':'wordSenseEditor';
 if(bank)editBank(record,null,concept?.id);else openWord(record,'',null,concept?.id);
 const blocks=[...$(editorId).querySelectorAll('.sense-block')];
 if(concept){
  applyConceptToSense(bank?'bank':'dictionary',blocks[0],concept);
  const combination=Semantics.suggestionProfile(lang(),concept).combinations.find(row=>bank||row.type==='root');
  if(combination){if(bank){$('bankType').value=combination.type;if($('bankLexiconPos'))$('bankLexiconPos').value=combination.pos;}else $('pos').value=combination.pos;}
  rememberDialog($(bank?'studioDialog':'wordDialog'));
 }else if(senseId){
  $(editorId).open=true;
  blocks.find(block=>block.dataset.senseId===senseId)?.querySelector('[data-entry-query]').focus();
 }
}

function visiblePriorityInputs(){
 return [...$('view').querySelectorAll('[data-sem-select]')].filter(input=>!input.closest('tr').hidden);
}
function refreshPrioritySelection(){
 const master=$('semSelectVisible');
 if(!master)return;
 const visible=visiblePriorityInputs(), checked=visible.filter(input=>prioritySelection.has(input.dataset.semSelect)).length;
 master.disabled=!visible.length;
 master.checked=!!visible.length&&checked===visible.length;
 master.indeterminate=checked>0&&checked<visible.length;
 $('semClearSelection').disabled=$('semSetPriority').disabled=!prioritySelection.size;
 $('semSelectionCount').textContent=prioritySelection.size+' selected · '+(prioritySelection.size-checked)+' off this page or hidden by filters';
}
function openPriorityPreview(){
 const ids=[...prioritySelection],hidden=ids.length-visiblePriorityInputs().filter(input=>input.checked).length;
 const selected=Semantics.catalog(lang()).filter(concept=>prioritySelection.has(concept.id));
 if(!selected.length)return;
 const updatePreview=()=>{
  const level=+$('semBulkPriority').value;
  $('semBulkPreview').textContent=selected.filter(c=>c.priority!==level).length+' priorities will change to '+conceptPriorityLabels[level]+'.';
 };
 semanticsDialog('Set priority for selected concepts',`
  <p>${ids.length} selected · ${hidden} off this page or hidden by filters. This action applies to all selected concepts.</p>
  ${workflowSelect('New priority','semBulkPriority',[1,2,3,0].map(n=>[n,conceptPriorityLabels[n]]),'1')}
  <p id="semBulkPreview" role="status"></p>`,'Apply priority',async ()=>{
   const current=new Map(Semantics.catalog(lang()).map(c=>[c.id,c.priority]));
   if(selected.length!==ids.length||selected.some(c=>current.get(c.id)!==c.priority))throw Error('The selection changed. Close this preview and review it again.');
   const level=+$('semBulkPriority').value, changed=selected.filter(c=>c.priority!==level);
   if(changed.length){
    const cfg=clone(Semantics.settings(lang()));
    for(const c of changed)cfg.priorities[c.id]=level;
    await persistVocabulary(cfg);
   }
   prioritySelection.clear();
   return changed.length+' concept priorities updated';
  });
 $('semBulkPriority').onchange=updatePreview;
 updatePreview();
}
$('view').addEventListener('table-visibility',e=>{
 if(e.target.id==='semPrioritiesTable')refreshPrioritySelection();
});

$('view').addEventListener('click',async e=>{
 const b=e.target.closest('button');
 if(!b||tab!=='semantics')return;
 try{
  if(b.id==='semSetPriority'){openPriorityPreview();return;}
  if(b.id==='semClearSelection'){
   prioritySelection.clear();
   $('view').querySelectorAll('[data-sem-select]').forEach(input=>input.checked=false);
   refreshPrioritySelection();$('semSelectVisible').focus();return;
  }
  if(b.hasAttribute('data-sem-return')){
   semanticsPage=semanticBrowser.returnView;render();
   const targets=[...$('view').querySelectorAll('[data-sem-concept]')].filter(el=>el.dataset.semConcept===semanticBrowser.returnConcept);
   const target=targets.find(el=>el.getClientRects().length)||$('view').querySelector('[data-sem-page]');target?.focus();target?.scrollIntoView({block:'nearest'});return;
  }
  if(b.dataset.semMove||b.dataset.semSort!==undefined){
   const kind=b.dataset.semKind,state=semanticBrowser[kind];
   if(b.dataset.semSort!==undefined){const column=+b.dataset.semSort;state.direction=state.sort===column?-state.direction:1;state.sort=column;state.page=1;}
   else state.page=({first:1,previous:state.page-1,next:state.page+1,last:state.pages})[b.dataset.semMove];
   render();
   const selector=b.dataset.semMove?`[data-sem-move="${b.dataset.semMove}"][data-sem-kind="${kind}"]`:`[data-sem-sort="${b.dataset.semSort}"][data-sem-kind="${kind}"]`;
   const replacement=$('view').querySelector(selector);(replacement&&!replacement.disabled?replacement:$('view').querySelector(`[data-sem-search="${kind}"] input`))?.focus();return;
  }
  if(b.dataset.semPage){semanticsPage=b.dataset.semPage;render();focusViewButton(b,'data-sem-page');return;}
  if(b.dataset.semConcept){if(semanticsPage!=='details')semanticBrowser.returnView=semanticsPage;semanticBrowser.returnConcept=b.dataset.semConcept;selectedConcept=b.dataset.semConcept;semanticsPage='details';render();const heading=$('view').querySelector('h2');heading.tabIndex=-1;heading.focus();heading.scrollIntoView({block:'nearest'});return;}
  if(b.dataset.semSense){
   const {kind,record,semSense}=b.dataset;
   const entry=(kind==='bank'?lang().studio?.bank||[]:lang().words).find(item=>item.id===record);
   if(!entry)throw Error('This entry no longer exists.');
   openSemanticEntry(kind,entry,semSense);
   return;
  }
  const concept=Semantics.catalog(lang()).find(c=>c.id===selectedConcept);
  if(b.dataset.semRelationRemove!==undefined){
   const cfg=clone(Semantics.settings(lang()));
   cfg.relations.splice(+b.dataset.semRelationRemove,1);
   await persistVocabulary(cfg);
   render();
   toast('Relationship removed');
   return;
  }
  const action=b.dataset.semAction;
  if(action==='toggle-active'){
   if(!concept||!['catalogLexical','catalogGrammar'].includes(concept.source))return;
   const cfg=clone(Semantics.settings(lang())),selected=new Set(cfg.catalogSelections||[]);
   if(selected.has(concept.id))selected.delete(concept.id);else selected.add(concept.id);
   cfg.catalogSelections=[...selected];
   await persistVocabulary(cfg);
   render();$('view').querySelector('[data-sem-action="toggle-active"]')?.focus();
   return;
  }
  if(action==='add')openConceptEditor();
  if(action==='edit')openConceptEditor(concept);
  if(action==='edit-combinations')openSuggestionCombinations(concept);
  if(action==='link')openConceptLink(concept);
  if(action==='add-relation')openConceptRelation(concept);
  if(action==='new-word'||action==='new-bank')openSemanticEntry(action==='new-bank'?'bank':'lexicon',null,null,concept);
 }catch(error){toast(error.message);}
});

$('view').addEventListener('change',async e=>{
 const input=e.target;
 if(tab!=='semantics')return;
 try{
  const catalogFields={semConceptList:value=>conceptList=value,semConceptDomain:value=>conceptDomainFilter=value,semCatalogCoverage:value=>catalogCoverage=value,semCatalogUse:value=>catalogUse=value,semCatalogReview:value=>catalogReview=value};
  const priorityFields={semPrioritySource:'source',semPriorityDomain:'domain',semPriorityCoverage:'coverage',semPriorityLevel:'priority'};
  if(input.dataset.semSize){semanticBrowser[input.dataset.semSize].size=+input.value;semanticBrowser[input.dataset.semSize].page=1;render();$('view').querySelector(`[data-sem-size="${input.dataset.semSize}"]`).focus();return;}
  if(catalogFields[input.id]||priorityFields[input.id]){
   semanticBrowser[catalogFields[input.id]?'catalog':'priorities'].page=1;semanticBrowser.catalogFilterOpen=true;
   if(catalogFields[input.id])catalogFields[input.id](input.value);
   else priorityFilters[priorityFields[input.id]]=input.value;
   render();$(input.id).focus();return;
  }
  if(input.dataset.semSelect||input.id==='semSelectVisible'){
   const fields=input.id==='semSelectVisible'?visiblePriorityInputs():[input];
   for(const field of fields){
    field.checked=input.checked;
    if(input.checked)prioritySelection.add(field.dataset.semSelect);
    else prioritySelection.delete(field.dataset.semSelect);
   }
   refreshPrioritySelection();return;
  }
  if(!['vocabularyMode','vocabularyCovered'].includes(input.id)&&!input.dataset.conceptPriority&&!input.dataset.semSource)return;
  const cfg=clone(Semantics.settings(lang()));
  if(input.id==='vocabularyMode')cfg.mode=input.value;
  if(input.id==='vocabularyCovered')cfg.allowCovered=input.checked;
  if(input.dataset.conceptPriority)cfg.priorities[input.dataset.conceptPriority]=+input.value;
  if(input.dataset.semSource)cfg.sources=[...$('view').querySelectorAll('[data-sem-source]:checked')].map(el=>el.dataset.semSource);
  await persistVocabulary(cfg);
  if(input.dataset.conceptPriority){const id=input.dataset.conceptPriority;render();($('view').querySelector(`[data-concept-priority="${CSS.escape(id)}"]`)||$('semPriorityLevel')).focus();toast('Concept priority saved');return;}
  if(input.dataset.semSource){
   render();
   const source=$('view').querySelector('[data-sem-source="'+input.dataset.semSource+'"]');
   if(source.closest('details'))source.closest('details').open=true;
   source.focus();
  }
 }catch(error){toast(error.message);render();}
});

$('view').addEventListener('submit',e=>{
 const form=e.target.closest('[data-sem-search]');if(!form||tab!=='semantics')return;
 e.preventDefault();const state=semanticBrowser[form.dataset.semSearch],data=new FormData(form);
 state.search=String(data.get('search')||'');state.filters={};
 for(const [key,value] of data)if(key.startsWith('column-')&&value)state.filters[+key.slice(7)]=String(value);
 state.page=1;const columnsOpen=form.querySelector('details').open;render();
 const replacement=$('view').querySelector(`[data-sem-search="${form.dataset.semSearch}"]`);replacement.querySelector('details').open=columnsOpen;replacement.querySelector('[name="search"]').focus();
});

$('view').addEventListener('table-page',e=>{
 const kind=e.target.dataset.paginationOwner;if(tab!=='semantics'||!['catalog','priorities'].includes(kind))return;
 Object.assign(semanticBrowser[kind],{page:e.detail.page,size:e.detail.size});render();
 const nav=$('view').querySelector(`[data-pagination-owner="${kind}"]`);
 (nav.querySelector(e.detail.action==='size'?'[data-page-size]':'[data-page-jump]')).focus({preventScroll:true});nav.scrollIntoView({block:'nearest'});
});

$('view').addEventListener('toggle',e=>{if(e.target.dataset.semFilterPanel&&semanticBrowser)semanticBrowser[e.target.dataset.semFilterPanel+'FilterOpen']=e.target.open;},true);
