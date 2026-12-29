import {createRoomServer} from '../room-server.mjs';
import {readFileSync} from 'node:fs';
const field=process.argv.includes('--field'),qa=process.argv.includes('--qa');
const html=readFileSync(new URL(field?(qa?'../quality/field-proof/index.html':'../dist/field/index.html'):qa?'../quality/anchor-proof/index.html':process.argv.includes('--coast')?'../dist/coast/index.html':process.argv.includes('--next')?'../dist/next/index.html':'../dist/index.html',import.meta.url));
const server=createRoomServer({turnUrls:[],stunUrl:undefined});
const [route]=server.listeners('request');
server.removeListener('request',route);
server.on('request',(req,res)=>{
 const addr=server.address(),origin='http://127.0.0.1:'+addr.port;
 const fail=(status)=>{res.statusCode=status;res.end()};
 if(req.socket.localAddress!=='127.0.0.1'||req.socket.remoteAddress!=='127.0.0.1'||req.headers.host!==origin.substring(7)||req.headers.origin&&req.headers.origin!==origin)return fail(403);
 if(req.method==='GET'&&(req.url==='/'||req.url==='/index.html')){
  res.writeHead(200,{'Content-Length':html.length,'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store',
  'Content-Security-Policy':"default-src 'self' data: blob:; script-src 'self' 'unsafe-inline' 'unsafe-eval' blob:; style-src 'self' 'unsafe-inline'; connect-src 'self' data: blob:; object-src 'none'; frame-ancestors 'none';",
  'Permissions-Policy':'camera=(), microphone=(), geolocation=()'});
  return res.end(html);
 }
 if(req.url==='/favicon.ico')return fail(204);
 if(!req.url.startsWith('/p2p/rooms'))return fail(404);
 return route(req,res);
});
server.listen(0,'127.0.0.1',()=>console.log(server.address().port));
process.stdin.once('end',()=>{server.closeAllConnections();server.close()});
process.stdin.resume();
