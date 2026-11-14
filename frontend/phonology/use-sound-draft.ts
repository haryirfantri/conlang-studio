import { useLayoutEffect, useRef, useState } from 'react';
import type { Snapshot } from '../types';
import type { PhonologyConfig, SoundCommand } from './model';
const bridge=window.StudioBridge;
export function useSoundDraft<T>(s:Snapshot,read:(cfg:PhonologyConfig)=>T){
 const [baseline,setBaseline]=useState(()=>({value:read(s.language.lab),fingerprint:s.languageFingerprint}));
 const [value,setValue]=useState(baseline.value),[busy,setBusy]=useState(false),[error,setError]=useState('');
 const pending=useRef(false),guard=useRef({dirty:false,busy:false});
 const errorRef=useRef<HTMLParagraphElement>(null);
 const dirty=JSON.stringify(value)!==JSON.stringify(baseline.value);
 useLayoutEffect(()=>{guard.current={dirty,busy};});
 useLayoutEffect(()=>{
  const unregister=bridge.setPhonologyGuard(()=>!pending.current&&(!guard.current.dirty||confirm('Leave this editor and discard its unsaved changes?')));
  const unload=(event:BeforeUnloadEvent)=>{if(guard.current.dirty||pending.current){event.preventDefault();event.returnValue='';}};
  window.addEventListener('beforeunload',unload);
  return()=>{unregister();window.removeEventListener('beforeunload',unload);};
 },[]);
 const edit=(next:T)=>{if(pending.current)return;setValue(next);setError('');};
 const discard=()=>{if(pending.current)return;const next=read(s.language.lab);setBaseline({value:next,fingerprint:s.languageFingerprint});setValue(next);setError('');};
 const save=async(command:SoundCommand)=>{
  if(pending.current)return false;const opener=document.activeElement instanceof HTMLElement?document.activeElement:null;let failed=false;pending.current=true;setBusy(true);setError('');
  try{const result=await bridge.savePhonology(s.languageId,baseline.fingerprint,command);if(!result)return false;const next=read(result.config);setBaseline({value:next,fingerprint:result.fingerprint});setValue(next);return true;}
  catch(problem){failed=true;setError(problem instanceof Error?problem.message:String(problem));requestAnimationFrame(()=>errorRef.current?.focus());return false;}
  finally{pending.current=false;setBusy(false);if(!failed)requestAnimationFrame(()=>{if(opener?.isConnected)opener.focus();});}
 };
 return {value,edit,baseline:baseline.value,dirty,busy,error,errorRef,discard,save,setError};
}
