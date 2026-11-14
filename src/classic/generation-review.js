/* Stable-ID selection and language-scoped, reversible pronunciation exclusions. */
(function(root){
'use strict';
const Assignment=typeof module!=='undefined'?require('./assignment-frequencies.js'):root.AssignmentFrequencies;
const Formation=typeof module!=='undefined'?require('./formation-profiles.js'):root.FormationProfiles;
const copy=x=>JSON.parse(JSON.stringify(x));
const identity=phonetic=>String(phonetic??'').replace(/\s+/gu,'').normalize('NFC');
function exclusions(language){return language.morphemeExclusions||[]}
function validateLanguage(language){Assignment.validateLanguage(language);Formation.validateLanguage(language);if(language.morphemeExclusions!==undefined&&!Array.isArray(language.morphemeExclusions))throw Error('Invalid exclusion list.');const rows=exclusions(language);if(rows.length>5000)throw Error('Use at most 5000 excluded morphemes per language.');const ids=new Set,forms=new Set;for(const r of rows){if(!r||typeof r.id!=='string'||!r.id||ids.has(r.id)||['text','phonetic','reason','created'].some(k=>typeof r[k]!=='string')||r.text.length>2000||r.phonetic.length>2000||r.reason.length>1000||!identity(r.phonetic)||forms.has(identity(r.phonetic))||!Number.isFinite(Date.parse(r.created)))throw Error('Invalid or duplicate excluded morpheme.');ids.add(r.id);forms.add(identity(r.phonetic));}if(language.generatedFormsView!==undefined&&!['cards','table','list'].includes(language.generatedFormsView))throw Error('Invalid generated forms view.');return language;}
function has(language,result){const key=identity(typeof result==='string'?result:result.phonetic);return exclusions(language).some(r=>identity(r.phonetic)===key)}
function add(language,results,{uid,reason='',created=new Date().toISOString()}={}){if(typeof uid!=='function'||!Array.isArray(results)||typeof reason!=='string')throw Error('Invalid exclusion request.');const rows=copy(exclusions(language)),known=new Set(rows.map(r=>identity(r.phonetic)));let added=0;for(const r of results){if(!r||typeof r.phonetic!=='string'||!identity(r.phonetic))throw Error('An exclusion needs a phonetic form.');const key=identity(r.phonetic);if(known.has(key))continue;rows.push({id:uid(),text:r.text||r.phonetic,phonetic:r.phonetic,reason,created,...(r.id?{sourceResultId:r.id}:{})});known.add(key);added++;}validateLanguage({...language,morphemeExclusions:rows});return {rows,added,skipped:results.length-added};}
function effectiveConfig(language,cfg){return {...copy(cfg),excludedPhonetics:exclusions(language).map(r=>identity(r.phonetic))}}
function selected(results,ids){const wanted=new Set(ids);return results.filter(r=>wanted.has(r.id))}
function retainSelection(results,ids){const valid=new Set(results.map(r=>r.id));return new Set([...ids].filter(id=>valid.has(id)))}
function setVisibleSelection(ids,visibleIds,checked){const next=new Set(ids);for(const id of visibleIds)if(checked)next.add(id);else next.delete(id);return next;}
const api={identity,exclusions,validateLanguage,has,add,effectiveConfig,selected,retainSelection,setVisibleSelection};if(typeof module!=='undefined')module.exports=api;else root.GenerationReview=api;
})(typeof window!=='undefined'?window:this);
