/* Versioned, integrity-checked JSON and atomic local persistence. */
(function(root){
'use strict';
const SCHEMA_VERSION=2, MAX_LANGUAGES=100;
function checkLanguageCount(count){if(!Number.isInteger(count)||count<1||count>MAX_LANGUAGES)throw Error("A workspace must contain between 1 and "+MAX_LANGUAGES+" languages.");}
function stable(value){if(Array.isArray(value))return '['+value.map(stable).join(',')+']';if(value&&typeof value==='object')return '{'+Object.keys(value).sort().filter(k=>value[k]!==undefined).map(k=>JSON.stringify(k)+':'+stable(value[k])).join(',')+'}';return JSON.stringify(value)}
function digest(value){let hash=2166136261;const serialized=stable(value);for(let i=0;i<serialized.length;i++)hash=Math.imul(hash^serialized.charCodeAt(i),16777619);return (hash>>>0).toString(16).padStart(8,'0')}
function pack(workspace){const body={...workspace,version:SCHEMA_VERSION};delete body.integrity;return {...body,integrity:{algorithm:'fnv1a32',value:digest(body)}}}
function unpack(input){const data=typeof input==='string'?JSON.parse(input):input;if(!data||typeof data!=='object')throw Error('Invalid workspace file.');if(data.integrity){const body={...data};delete body.integrity;if(data.integrity.algorithm!=='fnv1a32'||digest(body)!==data.integrity.value)throw Error('Workspace integrity check failed. Restore a checkpoint or an unmodified backup.');}if(data.version!==undefined&&![1,2].includes(data.version))throw Error('Unsupported workspace schema version.');if(!Array.isArray(data.languages))throw Error('Invalid workspace languages.');checkLanguageCount(data.languages.length);return data;}
function load(storage,key,validate=unpack){
 let raw;
 try{raw=storage.getItem(key)??null;}catch{
  return {state:null,raw:null,blocked:true,unavailable:true,notice:'This browser is blocking local storage. Saved data could not be read. Enable site storage and reload.'};
 }
 if(!raw)return {state:null,raw,blocked:false,notice:''};
 try{return {state:validate(unpack(raw)),raw,blocked:false,notice:''};}catch{
  try{
   const backup=storage.getItem(key+'.recovery');
   if(backup)return {state:validate(unpack(backup)),raw,blocked:true,notice:'The current workspace could not be read. A local recovery copy is open. Review Backup & restore before resuming saves.',damaged:raw};
  }catch{}
  return {state:null,raw,blocked:true,notice:'The saved workspace could not be read. Its original data was retained. Use Backup & restore to recover a checkpoint or a JSON backup.',damaged:raw};
 }
}
function write(storage,key,state){checkLanguageCount(state.languages?.length);const text=JSON.stringify(pack(state)),previous=storage.getItem(key);if(previous&&!storage.getItem(key+'.recovery')){try{unpack(previous);storage.setItem(key+'.recovery',previous)}catch{}}storage.setItem(key,text);if(storage.getItem(key)!==text)throw Error('Stored data could not be verified.');return true;}
function resume(storage,key,state){const damaged=storage.getItem(key);if(damaged)storage.setItem(key+'.quarantine',damaged);write(storage,key,state);}
function csv(rows){const cell=value=>{let text=String(value??'');if(/^[=+@\-\t\r]/.test(text))text="'"+text;return '"'+text.replaceAll('"','""')+'"'};return '\uFEFF'+rows.map(row=>row.map(cell).join(',')).join('\r\n');}
const api={SCHEMA_VERSION,MAX_LANGUAGES,checkLanguageCount,stable,digest,pack,unpack,load,write,resume,csv};if(typeof module!=='undefined')module.exports=api;else root.WorkspaceCore=api;
})(typeof window!=='undefined'?window:this);
