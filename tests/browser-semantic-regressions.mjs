/* Browser end-to-end scenarios for the documented CUA Tab API.
   Run against a disposable local preview through cua_repl; never against production.
   Each scenario creates its own disposable language and uses only visible UI actions.
   This is intentionally separate from the Node-only npm test runner. */
export async function recoveryRegression(tab,name){
 const p=tab.playwright,button=text=>p.getByRole('button',{name:text,exact:true}),nav=text=>p.getByRole('navigation',{name:'Studio sections'}).getByRole('button',{name:text,exact:true});
 const check=(value,message)=>{if(!value)throw Error(message);};
 await button('＋ New language').click();await p.getByRole('textbox',{name:'Language name',exact:true}).fill(name);await button('Create language').click();await p.getByRole('dialog',{name:'Create a language',exact:true}).waitFor({state:'hidden'});
 await nav('Semantics').click();await button('Priorities & coverage').click();await p.getByRole('checkbox',{name:'Lexical Core · 95 prompts',exact:true}).uncheck();
 await nav('Morphology').click();await p.getByRole('spinbutton',{name:'Number of forms',exact:true}).fill('1');await button('↻ Generate forms').click();await button('Add all to lexicon').click();await p.locator('#pairingWordClass').selectOption('class:verb');
 check((await p.locator('#pairingEligibility').textContent()).startsWith('0 reviewed concepts'),'Eligibility must honor the explicit verb class');
 await button('Preview pairings').click();check((await p.locator('#generatedPairingResults').textContent()).includes('1 meaning draft'),'Incompatible verb must be a draft');await button('Save pairings').click();await p.getByRole('dialog',{name:'Pair generated forms'}).waitFor({state:'hidden'});
 await nav('Lexicon').click();await button('Match review (1)').click();await button('Assign meaning').click();await button('Suggest random meaning').click();
 check((await p.locator('[data-random-preview]').textContent()).includes('No uncovered concepts'),'Meaning-only suggestion must constrain verb');check(!(await button('Use this suggestion').isVisible()),'No incompatible proposal may be applied');
 await button('Suggest meaning and classification').click();await button('Use this suggestion').click();
 const values=await p.locator('#conceptDialog').evaluate(el=>({type:el.querySelector('#draftType').value,pos:el.querySelector('#draftPos').value,concept:el.querySelector('#draftConcept').value}));
 check(values.type==='root'&&values.pos==='pronoun'&&/^G-PER-/.test(values.concept),'Complete proposal must be a person/pronoun root');
 await button('Save draft entry').click();await p.getByRole('dialog',{name:'Assign a draft meaning'}).waitFor({state:'hidden'});await button('Entries').click();
 check((await p.getByRole('table',{name:'Lexicon entries'}).textContent()).includes('pronoun'),'Committed lexical entry must keep the proposed class');
 return {case:'recovery + eligibility',result:'PASS',...values};
}
export async function unresolvedRegression(tab,name){
 const p=tab.playwright,button=text=>p.getByRole('button',{name:text,exact:true}),nav=text=>p.getByRole('navigation',{name:'Studio sections'}).getByRole('button',{name:text,exact:true});
 const check=(value,message)=>{if(!value)throw Error(message);};
 await button('＋ New language').click();await p.getByRole('textbox',{name:'Language name',exact:true}).fill(name);await button('Create language').click();await p.getByRole('dialog',{name:'Create a language'}).waitFor({state:'hidden'});
 await nav('Semantics').click();await button('Priorities & coverage').click();await p.getByRole('checkbox',{name:'Lexical Core · 95 prompts',exact:true}).uncheck();await p.getByRole('checkbox',{name:'Grammar Core · 11 prompts',exact:true}).uncheck();
 await nav('Morphology').click();await p.getByRole('spinbutton',{name:'Number of forms',exact:true}).fill('1');await button('↻ Generate forms').click();await button('Add all to lexicon').click();await p.locator('#pairingType').selectOption('random');await p.locator('#pairingWordClass').selectOption('random');await button('Preview pairings').click();await button('Save pairings').click();await p.getByRole('dialog',{name:'Pair generated forms'}).waitFor({state:'hidden'});
 await nav('Lexicon').click();await button('Match review (1)').click();check((await p.locator('#meaningDraftTable').textContent()).includes('unassigned'),'Draft list must not invent root');await button('Assign meaning').click();
 check(await p.locator('#draftType').evaluate(el=>el.value)==='','Unresolved draft needs an explicit type');await p.locator('#draftMeaning').fill('Manual prefix');await p.locator('#draftPos').fill('noun');await button('Save draft entry').click();check(await p.getByRole('dialog',{name:'Assign a draft meaning'}).isVisible(),'Missing type must prevent saving');
 await p.locator('#draftType').selectOption('prefix');await button('Save draft entry').click();await p.getByRole('dialog',{name:'Assign a draft meaning'}).waitFor({state:'hidden'});await button('Entries').click();check(!(await p.getByRole('table',{name:'Lexicon entries'}).count()),'Bound completion must not create a lexicon entry');
 await nav('Morphology').click();await button('Morpheme bank').click();check((await p.getByRole('table',{name:'Morpheme bank'}).textContent()).includes('prefix'),'Chosen prefix must be stored in the bank');
 return {case:'explicit unassigned recovery + bound routing',result:'PASS'};
}
export async function incomingMatchRegression(tab,form){
 const p=tab.playwright,button=text=>p.getByRole('button',{name:text,exact:true});
 const check=(value,message)=>{if(!value)throw Error(message);};
 await button('＋ Add a word').click();await p.locator('#word').fill(form);await p.locator('#ipa').fill(form);await p.locator('#meaning').fill('Incoming manual sense');await p.locator('#pos').fill('verb');await button('Save word').click();await p.getByRole('dialog',{name:'Add a word'}).waitFor({state:'hidden'});await button('Match review (1)').click();await button('Edit incoming meaning').click();await button('Suggest random meaning').click();
 check((await p.locator('[data-random-preview]').textContent()).includes('No uncovered concepts'),'Incoming meaning must constrain verb');check(!(await button('Use this suggestion').isVisible()),'Incompatible incoming suggestion must not be applicable');
 await button('Suggest meaning and classification').click();await button('Use this suggestion').click();check(await p.locator('#matchPos').evaluate(el=>el.value)==='pronoun','Incoming complete proposal must use pronoun');await button('Save incoming meaning').click();await p.getByRole('dialog',{name:'Incoming meaning: '+form}).waitFor({state:'hidden'});
 return {case:'incoming match recovery',result:'PASS'};
}
export async function shapeRegression(tab){
 const p=tab.playwright,button=text=>p.getByRole('button',{name:text,exact:true});
 await button('＋ Add a word').click();await p.locator('#word').fill('ŋáɬǀə');await p.locator('#ipa').fill('ŋáɬǀə');await p.locator('#meaning').fill('Shape persistence test');await p.locator('[data-assignment-shape] summary').click();await p.locator('#dictionaryAssignmentCount').fill('1');await p.locator('#dictionaryAssignmentStructures').fill('CV');await button('Save word').click();await p.getByRole('dialog',{name:'Add a word'}).waitFor({state:'hidden'});await button('Edit ŋáɬǀə').click();
 const actual=await p.locator('#wordDialog').evaluate(el=>({ipa:el.querySelector('#ipa').value,count:el.querySelector('#dictionaryAssignmentCount').value,structures:el.querySelector('#dictionaryAssignmentStructures').value}));if(actual.ipa!=='ŋáɬǀə'||actual.count!=='1'||actual.structures!=='CV')throw Error('Manual Unicode form and shape did not survive save/reopen');await button('Cancel').click();return {case:'manual shape persistence',result:'PASS'};
}
