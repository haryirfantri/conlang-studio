/** Dependency-free static server. Serves dist only; no auth, API or data writes. */
import {createServer} from 'node:http';
import {createReadStream} from 'node:fs';
import {realpath,stat} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import {resolve,sep,extname} from 'node:path';
const root=await realpath(fileURLToPath(new URL('../dist/',import.meta.url)));
const host=process.env.HOST||'127.0.0.1',port=Number(process.env.PORT||4173);
if(!Number.isInteger(port)||port<0||port>65535)throw Error('PORT must be an integer from 0 to 65535.');
const mime={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.mjs':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.json':'application/json; charset=utf-8','.md':'text/markdown; charset=utf-8','.txt':'text/plain; charset=utf-8','.svg':'image/svg+xml','.png':'image/png','.jpg':'image/jpeg','.jpeg':'image/jpeg','.webp':'image/webp','.ico':'image/x-icon','.woff':'font/woff','.woff2':'font/woff2','.ttf':'font/ttf'};
const server=createServer(async(req,res)=>{
 const fail=(code,text)=>{res.writeHead(code,{'Content-Type':'text/plain; charset=utf-8','X-Content-Type-Options':'nosniff'});res.end(req.method==='HEAD'?'':text)};
 if(!['GET','HEAD'].includes(req.method)){res.setHeader('Allow','GET, HEAD');fail(405,'Method not allowed');return;}
 try{
  const path=decodeURIComponent(new URL(req.url,'http://localhost').pathname);
  if(path.includes('\0')||path.includes('\\')||path.split('/').some(x=>x.startsWith('.'))){fail(403,'Forbidden');return;}
  let file=resolve(root,'.'+path);
  if(file!==root&&!file.startsWith(root+sep)){fail(403,'Forbidden');return;}
  let info=await stat(file);if(info.isDirectory()){file=resolve(file,'index.html');info=await stat(file);}
  const canonical=await realpath(file);
  if(!canonical.startsWith(root+sep)||!info.isFile()){fail(403,'Forbidden');return;}
  res.writeHead(200,{'Content-Type':mime[extname(file).toLowerCase()]||'application/octet-stream','Content-Length':info.size,'Cache-Control':'no-cache','X-Content-Type-Options':'nosniff'});
  if(req.method==='HEAD'){res.end();return;}
  const stream=createReadStream(canonical);stream.on('error',()=>res.destroy());stream.pipe(res);
 }catch(error){if(!res.headersSent)fail(error instanceof URIError?400:404,error instanceof URIError?'Invalid URL':'Not found');else res.destroy();}
});
server.listen(port,host,()=>{const address=server.address();console.log('Conlang Studio: http://'+(host==='0.0.0.0'?'localhost':host)+':'+address.port+'/');console.log('Static browser-local app; this server does not provide authentication or cloud storage.');});
for(const signal of ['SIGINT','SIGTERM'])process.on(signal,()=>server.close(()=>process.exit(0)));
