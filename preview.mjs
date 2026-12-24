import http from 'node:http';
import fs from 'node:fs/promises';
const local=new URL('./dist/index.html',import.meta.url);
const port=Number(process.env.PORT)||4173;
http.createServer(async(req,res)=>{
 if(!['/','/index.html'].includes(req.url.split('?')[0])){res.writeHead(404);res.end();return}
 try{const html=await fs.readFile(local);res.writeHead(200,{'Content-Type':'text/html;charset=UTF-8','Cache-Control':'no-store'});res.end(html)}
 catch {res.writeHead(503);res.end('Run npm run build first.')}
}).listen(port,'127.0.0.1',()=>console.log('http://127.0.0.1:'+port));
