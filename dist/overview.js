'use strict';

function overviewPanel(language){
 const shared=SoundSystem.summary(language.lab);
 const active=Semantics.coverage(language).filter(c=>c.active);
 const linked=active.filter(c=>c.lexicon.length).length;
 const bankOnly=active.filter(c=>!c.lexicon.length&&c.bank.length).length;
 const notes=Object.values(language.grammar).filter(note=>note.trim()).length;
 const pending=AdditionReview.review(language).pending.length,drafts=AdditionReview.drafts(language).length;
 const fallback='A place to turn sounds into words, and words into a living language.';
 const properties=[['Lexicon entries',language.words.length,'lexicon'],['Inventory entries',shared.total,'sounds'],['Word order',language.order||'—','grammar'],['Grammar sections with notes',notes+' / 5','grammar']];
 return `<div class="overview-banner">${heading('LANGUAGE WORKSPACE',language.name,`<span class="overview-description">${language.autonym?`<span class="overview-autonym">${esc(language.autonym)}</span>`:''}${esc(language.description?.trim()||fallback)}</span>`)}
  <div class="overview-actions" role="group" aria-label="Workspace shortcuts">
   <button class="primary" id="addWord">＋ Add a word</button>
   <button type="button" data-go="lab" data-section="generate">Generate morphemes <svg class="ui-arrow" viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><path d="M4 12 12 4M4 4h8v8" fill="none" stroke="currentColor" stroke-width="1.5"/></svg></button>
   ${pending||drafts?'<button type="button" data-go="lexicon" data-section="matches">Review additions ('+(pending+drafts)+') <svg class="ui-arrow" viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><path d="M4 12 12 4M4 4h8v8" fill="none" stroke="currentColor" stroke-width="1.5"/></svg></button>':''}
  </div>
 </div>
 <section class="card overview-properties" aria-labelledby="profileTitle"><div class="card-head"><h2 id="profileTitle">Language profile</h2><button type="button" data-go="settings">Edit settings <svg class="ui-arrow" viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><path d="M4 12 12 4M4 4h8v8" fill="none" stroke="currentColor" stroke-width="1.5"/></svg></button></div>
  ${language.culture?`<p class="muted overview-culture">${esc(language.culture)}</p>`:''}
  <dl class="overview-metrics">${properties.map(([label,value,destination])=>`<div><dt>${label}</dt><dd><button type="button" data-go="${destination}" aria-label="${label}: ${esc(value)}"><span>${esc(value)}</span><span aria-hidden="true"><svg class="ui-arrow" viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><path d="M4 12 12 4M4 4h8v8" fill="none" stroke="currentColor" stroke-width="1.5"/></svg></span></button></dd></div>`).join('')}</dl>
 </section>
 ${starterGuidance(language,active,notes)}
 <div class="overview-work">
  ${recentWords(language)}
  <div class="overview-reference">
  <section class="card overview-progress"><div class="card-head"><h2>Vocabulary coverage</h2><button type="button" data-go="semantics" data-section="priorities">Open coverage <svg class="ui-arrow" viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><path d="M4 12 12 4M4 4h8v8" fill="none" stroke="currentColor" stroke-width="1.5"/></svg></button></div>
   <p class="overview-coverage-number"><strong>${linked}</strong> of ${active.length} active concepts linked</p>
   <progress value="${linked}" max="${active.length||1}" aria-label="Active concepts with a linked Lexicon sense"></progress>
   <p class="hint">A concept counts once when at least one Lexicon sense links to it. One entry can cover several concepts.</p>
   <p class="overview-coverage-counts"><span>${bankOnly} bank only</span><span>${active.length-linked-bankOnly} missing</span></p>
  </section>

  <section class="card overview-sounds"><div class="card-head"><h2>Phonology preview</h2><button type="button" data-go="sounds" data-section="chart">Edit sounds <svg class="ui-arrow" viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><path d="M4 12 12 4M4 4h8v8" fill="none" stroke="currentColor" stroke-width="1.5"/></svg></button></div>
   <dl class="overview-sound-list">
    <div><dt>Syllable patterns</dt><dd>${esc(shared.patterns.join(' · '))||'—'}</dd></div>
    <div><dt>Morpheme lengths</dt><dd>${esc(shared.lengths.join(', '))||'—'} syllables</dd></div>
   </dl>
   <details class="table-filter-panel"><summary>Show sound inventory</summary>
    <dl class="overview-sound-list">
     <div><dt>Onsets & codas</dt><dd class="lexeme-ipa">${esc(shared.consonants.join(' '))||'—'}</dd></div>
     <div><dt>Nuclei</dt><dd class="lexeme-ipa">${esc(shared.vowels.join(' '))||'—'}</dd></div>
     ${shared.tones.length?`<div><dt>Tones</dt><dd class="lexeme-ipa">${esc(shared.tones.join(' '))}</dd></div>`:''}
    </dl>
   </details>
  </section>
  </div>
 </div>`;
}

const starterGuideKey='conlang-studio:starter-guide';
let starterGuidePreference;
try{starterGuidePreference=localStorage.getItem(starterGuideKey);}catch{}

function starterGuidance(language,active,notes){
 const bank=language.studio?.bank||[];
 let reviewed=starterReviewed.get(language.id)||false;if(!starterReviewed.has(language.id))try{reviewed=localStorage.getItem('conlang-studio:starter-reviewed:'+language.id)==='true';}catch{}
 const open=starterGuidePreference==='open'||(!starterGuidePreference&&!language.words.length&&!notes&&!bank.length);
 const concept=active.filter(c=>!c.lexicon.length&&c.priority>0)
  .sort((a,b)=>a.tier-b.tier||a.priority-b.priority)[0];
 const wordStep=bank.length
  ?'<li>To build on a saved form, open the <button class="text-action" type="button" data-go="lab" data-section="bank">Morpheme bank</button> and transfer it to the Lexicon.</li>'
  :'<li>Already have a form in mind? Use <strong>Add a word</strong> above to record its spelling and a first meaning.</li>';
 return `<details id="starterGuide" class="starter-guide" ${open?'open':''}>
  <summary>Starter guidance</summary>
  <p class="muted">Choose any starting point. These optional prompts have no required order; collapse this guidance to dismiss it and reopen it whenever useful.</p>
  <label class="row"><input class="list-check" type="checkbox" data-starter-reviewed="${esc(language.id)}" ${reviewed?'checked':''}> I have reviewed the starter sounds</label><p class="hint">New languages include editable starter sounds. This check records your review, independently of the inventory.</p>
  <ul>
   <li><button class="text-action" type="button" data-go="settings">Review the language name and settings</button>.</li>
   <li><button class="text-action" type="button" data-go="sounds" data-section="chart">Review the starter sounds</button> and adjust their pronunciation or spelling.</li>
   <li><button class="text-action" type="button" data-go="lab" data-section="generate">Generate forms</button> or <button class="text-action" type="button" data-go="lab" data-section="bank">develop the Morpheme bank</button>. ${bank.length?`${bank.length} bank entries recorded.`:'No bank entries yet.'}</li>
   ${language.words.length?`<li><button class="text-action" type="button" data-go="lexicon">Continue developing vocabulary</button> · ${language.words.length} entries recorded.</li>`:wordStep}
   ${notes?'<li><button class="text-action" type="button" data-go="grammar" data-section="overview">Continue developing grammar</button>.</li>':'<li><button class="text-action" type="button" data-go="grammar" data-section="overview">Record a grammar rule</button>, such as how a basic sentence is ordered.</li>'}
   ${concept?`<li>Explore <button class="text-action" type="button" data-go="semantics" data-section="details" data-concept="${esc(concept.id)}">${esc(concept.label)}</button> in Semantics to create a word for that concept or link a sense.</li>`:''}
  </ul>
 </details>`;
}

document.addEventListener('click',event=>{
 const summary=event.target.closest('#starterGuide > summary');
 if(!summary)return;
 starterGuidePreference=summary.parentElement.open?'closed':'open';
 try{localStorage.setItem(starterGuideKey,starterGuidePreference);}catch{}
});

const starterReviewed=new Map();
document.addEventListener('change',event=>{
 const id=event.target.dataset.starterReviewed;if(!id)return;
 starterReviewed.set(id,event.target.checked);
 try{localStorage.setItem('conlang-studio:starter-reviewed:'+id,String(event.target.checked));}catch{}
});
