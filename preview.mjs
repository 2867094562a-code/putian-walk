import http from 'node:http';
import fs from 'node:fs/promises';
const field=process.argv.includes('--field');
const coast=process.argv.includes('--coast');
const next=process.argv.includes('--next');
const local=new URL(field?'./dist/field/index.html':coast?'./dist/coast/index.html':next?'./dist/next/index.html':'./dist/index.html',import.meta.url);
const port=Number(process.env.PORT)||(field?4176:coast?4175:next?4174:4173);
http.createServer(async(req,res)=>{
 if(!['/','/index.html'].includes(req.url.split('?')[0])){res.writeHead(404);res.end();return}
 try{const html=await fs.readFile(local);res.writeHead(200,{'Content-Type':'text/html;charset=UTF-8','Cache-Control':'no-store'});res.end(html)}
 catch {res.writeHead(503);res.end(field?'Run npm run build:field first.':coast?'Run npm run build:coast first.':next?'Run npm run build:next first.':'Restore dist/index.html from the stable release.')}
}).listen(port,'127.0.0.1',()=>console.log('http://127.0.0.1:'+port));
