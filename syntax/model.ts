/** Approved Syntax V1 contract, shared by the running editors. */
export type Status='draft'|'active'|'archived'|'needs-review';
export type ReferenceType='word'|'sense'|'example'|'category'|'relation'|'clausePattern'|'phrasePattern'|'construction'|'frame'|'token'|'constituent'|'slot'|'morpheme'|'paradigm';
export interface UnresolvedReference {path:string;targetType:ReferenceType;targetId:string;reason:string}
export interface RecordBase {id:string;label:string;status:Status;description?:string;notes?:string;exampleIds?:string[];unresolvedReferences?:UnresolvedReference[]}
export interface FeatureRequirement {key:string;value:string;paradigmId?:string;notes?:string}
export interface Slot {id:string;label:string;optional:boolean;categoryId?:string|null;relationId?:string|null;semanticRole?:string;featureRequirements?:FeatureRequirement[]}
export interface BeforeConstraint {id:string;kind:'before';beforeSlotId:string;afterSlotId:string}
export interface ClausePattern extends RecordBase {context?:string;orderMode:'specified'|'flexible'|'discourse-conditioned'|'descriptive';slots:Slot[];constraints:BeforeConstraint[]}
export interface PhrasePattern extends ClausePattern {arrangement:'continuous'|'discontinuous'|'unspecified';headSlotIds?:string[]}
export interface Construction extends RecordBase {kind:string;conditions?:string;clausePatternIds?:string[];phrasePatternIds?:string[];featureRequirements?:FeatureRequirement[]}
export interface Participant {id:string;label:string;semanticRole:string;optional:boolean;relationId?:string|null;featureRequirements?:FeatureRequirement[]}
export interface PredicateFrame extends RecordBase {wordId:string;senseId?:string;participants:Participant[]}
export interface AnalysisToken {id:string;kind:'surface'|'unknown'|'omitted'|'nonlexical';span?:{start:number;end:number};wordId?:string;senseId?:string;morphemeId?:string;notes?:string}
export interface Constituent {id:string;label:string;tokenIds:string[];childIds:string[];categoryId?:string|null;relationId?:string|null;semanticRole?:string}
export interface ExampleAnalysis extends RecordBase {grammarExampleId:string;clausePatternId?:string|null;constructionIds?:string[];sourceDigest?:string;tokens:AnalysisToken[];constituents:Constituent[];checkStatus:'not-checked'|'not-enough-information'|'manually-illustrated'|'needs-review'}
export interface SyntaxV1 {version:1;categories:RecordBase[];relations:RecordBase[];clausePatterns:ClausePattern[];phrasePatterns:PhrasePattern[];constructions:Construction[];predicateFrames:PredicateFrame[];exampleAnalyses:ExampleAnalysis[];extensions?:Record<string,unknown>}
