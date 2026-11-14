export type InventoryCode = '1C'|'2C'|'3C'|'1V'|'2V'|'3V'|'1K'|'2K'|'3K'|'T';
export type SoundRole = 'C'|'V'|'K'|'T';
export type SoundView = 'chart'|'inventory'|'patterns'|'phonology'|'contexts';
export interface SoundEntry { sound:string; text:string; phonemes?:string[]; segmentationReview?:boolean }
export interface Frequency { value:string; weight:number }
export interface ContextRule { id:string;name:string;type:'ban'|'replace';target:string;replacement:string;left:string;right:string;enabled:boolean }
export interface PhonologyConfig { inventory:Record<InventoryCode,SoundEntry[]>;allowedForms:string[];rules:Record<string,Frequency[]>;phonology:{version:1;phonemes:{id:string;symbol:string}[];classes:{name:string;members:string[]}[];rules:ContextRule[]};[key:string]:unknown }
export interface SoundMigration {pending:boolean;reasons:string[];archive:Record<string,string|number>|null;version:1}
export interface SoundContext {view:SoundView;code:InventoryCode;mode:'inventory'|'generation';position:string;pattern:string}
export interface PhonologyReference {groups:Record<SoundRole,[InventoryCode,string][]>;roles:Record<SoundRole,string>;codes:Record<InventoryCode,string>;positions:Record<string,string>;forms:Record<string,string[]>;formNames:Record<string,string>;labels:Record<string,string>;consonantPlaces:string[];consonantRows:[string,string[]][];extras:string[];vowelPlaces:string[];vowelRows:[string,string[]][];suggestions:Record<string,string>}
export type SoundCommand =
 | {kind:'frequencies';code:InventoryCode|null;pattern:string;position:string;changes:{key:string;value:string;weight:number}[]}
 | {kind:'inventory';code:InventoryCode;entries:{sound:string;units?:string[]}[]}
 | {kind:'inventoryText';code:InventoryCode;text:string}
 | {kind:'patterns';patterns:string[]}
 | {kind:'units';symbols:string;classes:{name:string;members:string}[]}
 | {kind:'contexts';rules:ContextRule[]}
 | {kind:'review'};
export function entryTokens(cfg:PhonologyConfig,entry:SoundEntry):string[]{return entry.phonemes?.map(id=>cfg.phonology.phonemes.find(unit=>unit.id===id)?.symbol||'')||[entry.sound.normalize('NFC')];}
