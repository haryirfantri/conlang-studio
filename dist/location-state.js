/* URL state contains navigation IDs, never language text or editor content. */
(function(root){
'use strict';
const views={syntax:['overview','order','phrases','constructions','examples','frames','checks','categories','relations'],overview:[''],sounds:['chart','inventory','patterns','phonology','contexts'],lab:['generate','saved','exclusion','rules','assignments','constraints','bank','builder','snapshots'],lexicon:['entries','matches'],semantics:['concepts','priorities','details'],grammar:['overview','nouns','verbs','syntax','examples'],orthography:['scratchpad','rules','base'],tools:['morphology','history','recovery'],settings:['']};
function clean(value){if(!value||!Object.hasOwn(views,value.module))return null;return {module:value.module,view:views[value.module].includes(value.view)?value.view:views[value.module][0],language:typeof value.language==='string'?value.language.slice(0,200):'',...(value.module==='syntax'&&['frames','examples'].includes(value.view)&&typeof value.record==='string'&&/^[A-Za-z0-9][A-Za-z0-9._:-]{0,127}$/.test(value.record)?{record:value.record}:{}),concept:value.module==='semantics'&&value.view==='details'&&typeof value.concept==='string'?value.concept.slice(0,200):''};}
function encode(value){const v=clean(value);if(!v)return '';return '#studio?'+new URLSearchParams(Object.entries(v).filter(([,value])=>value)).toString();}
function parse(hash){if(!String(hash).startsWith('#studio?'))return null;return clean(Object.fromEntries(new URLSearchParams(hash.slice(8))));}
const api={views,clean,encode,parse};if(typeof module==='object'&&module.exports)module.exports=api;else root.LocationState=api;
})(globalThis);
