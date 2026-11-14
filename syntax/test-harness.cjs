/* Test-only execution of the existing v47 import and upgrade functions. No browser or real storage. */
'use strict';
const vm=require('node:vm'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto').webcrypto;
function create({syntax=false}={}){
 const elements=new Map(),storage=new Map();const get=id=>{if(!elements.has(id))elements.set(id,{id,value:'',innerHTML:'',textContent:'',style:{},hidden:true,showModal(){this.open=true},close(){this.open=false},classList:{toggle(){}},click(){}});return elements.get(id)};
 const core=name=>require('../dist/'+name+'.js');
 const c=vm.createContext({...(syntax?{SyntaxCore:require('./core.cjs')}:{ }),crypto,clone:structuredClone,document:{getElementById:get,querySelectorAll:()=>[],addEventListener(){}},window:{},localStorage:{getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,v)},setTimeout:()=>0,clearTimeout(){},RecoveryVault:{async checkpoint(){}},...Object.fromEntries([['OrthographyCore','orthography-core'],['Composition','composition'],['WorkspaceCore','workspace-core'],['AdditionReview','addition-review'],['GenerationReview','generation-review'],['Semantics','semantics'],['LinguisticsCore','linguistics-core'],['MorphemeLinks','morpheme-links'],['Morphology','morphology'],['StudioData','studio-core'],['SoundSystem','sound-system']].map(([name,file])=>[name,core(file)]))});
 for(const file of ['grammar-examples','workspace-backup','app'])vm.runInContext(fs.readFileSync(path.join(__dirname,'../dist/'+file+'.js'),'utf8'),c,{filename:file+'.js'});
 return {context:c,storage};
}
module.exports={create};
