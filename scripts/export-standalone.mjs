import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {resolve,dirname,extname} from 'node:path';
import {fileURLToPath} from 'node:url';
const [version,output]=process.argv.slice(2);if(!/^\d+$/.test(version||'')||!output)throw Error('Usage: node scripts/export-standalone.mjs VERSION OUTPUT');
const root=resolve(dirname(fileURLToPath(import.meta.url)),'../dist');
const mime={'.woff':'font/woff','.woff2':'font/woff2','.md':'text/markdown','.svg':'image/svg+xml'};
function data(path){return 'data:'+(mime[extname(path)]||'application/octet-stream')+';base64,'+readFileSync(path).toString('base64');}
let html=readFileSync(resolve(root,'index.html'),'utf8');
html=html.replace(/<link rel="stylesheet" href="([^"]+)">/g,(_,name)=>{const path=resolve(root,name);let css=readFileSync(path,'utf8');css=css.replace(/url\(([^)]+)\)/g,(original,url)=>{const target=url.replace(/^["']|["']$/g,'').trim();return /^(data:|https?:|#)/.test(target)?original:'url('+data(resolve(dirname(path),target))+')';});return '<style>'+css.replace(/<\/style/gi,'<\\/style')+'</style>';});
html=html.replace(/<script src="([^"]+)"><\/script>/g,(_,name)=>'<script>'+readFileSync(resolve(root,name),'utf8').replaceAll('conlang-studio-canonical-v1',`conlang-studio-v${version}-standalone-preview-v1`).replaceAll('conlang-studio-canonical-recovery',`conlang-studio-v${version}-standalone-recovery`).replace(/<\/script/gi,'<\\/script')+'</script>');
html=html.replace('<title>Conlang Studio</title>',`<title>Conlang Studio · Version ${version} Preview</title>`);
if(/<script[^>]+src=|<link[^>]+stylesheet/.test(html)||html.includes('conlang-studio-canonical-v1'))throw Error('Standalone validation failed.');
mkdirSync(dirname(resolve(output)),{recursive:true});writeFileSync(resolve(output),html);console.log(resolve(output));
