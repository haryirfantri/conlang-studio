import {readFileSync,writeFileSync} from 'node:fs';
const docs=readFileSync(new URL('../dist/data-format.md',import.meta.url));
const file=new URL('../dist/language-tools.js',import.meta.url),source=readFileSync(file,'utf8');
const pattern=/data:text\/markdown;base64,[A-Za-z0-9+/=]+/;
if(!pattern.test(source))throw Error('Data-format download target was not found.');
const updated=source.replace(pattern,'data:text/markdown;base64,'+docs.toString('base64'));
if(updated!==source)writeFileSync(file,updated);
