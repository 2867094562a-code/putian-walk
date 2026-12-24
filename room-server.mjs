// Standalone, in-memory LAN rendezvous. No data-channel relay or external dependencies.
import { createHmac, randomBytes, randomInt } from 'node:crypto';
import { realpathSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { isIP } from 'node:net';
import { fileURLToPath } from 'node:url';
import { validateNickname } from './src/name-filter.js';

const HTML = new URL('./dist/index.html', import.meta.url);
const ICP_FOOTER = '<footer class="site-icp"><a href="https://beian.miit.gov.cn/" target="_blank" rel="noopener noreferrer">闽ICP备2023017518号</a></footer>';
const SCENES = new Set([null, 'mazu', 'xinghua', 'guanghua', 'jiulihu', 'mulan', 'shaolin']);
const ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const BODY = 64 * 1024, IDLE = 120_000, MAX_AGE = 2 * 60 * 60 * 1000;
const isObject = o => o !== null && typeof o === 'object' && !Array.isArray(o);
const only = (o, keys) => isObject(o) && Object.keys(o).every(k => keys.includes(k));
const privateIP = ip => /^(127\.|10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/.test(ip);
const fail = (status, error, reason) => { throw Object.assign(new Error(error), {status, error, reason}); };
const send = (res, obj, status = 200) => {
  res.writeHead(status, {'Content-Type':'application/json; charset=utf-8'});
  res.end(JSON.stringify(obj));
};

async function json(req) {
  if (!/^application\/json(?:\s*;|$)/i.test(req.headers['content-type'] || '')) fail(415,'json_required');
  if (+req.headers['content-length'] > BODY) fail(413,'too_large');
  const chunks = [];
  let size = 0;
  for await (const chunk of req.iterator({destroyOnReturn:false})) {
    if ((size += chunk.length) > BODY) fail(413,'too_large');
    chunks.push(chunk);
  }
  try {
    const data = JSON.parse(new TextDecoder('utf8',{fatal:true}).decode(Buffer.concat(chunks)));
    if (isObject(data)) return data;
  } catch {}
  fail(400,'invalid_json');
}

function profile(data, old) {
  const scene = 'scene' in data ? data.scene : old?.scene ?? null;
  if (!SCENES.has(scene)) fail(400,'invalid_scene');
  if (old && !('name' in data)) return {name:old.name, scene};
  const result = validateNickname(data.name);
  if (!result.ok || typeof data.name !== 'string') fail(400,'invalid_name',result.reason);
  return {name:result.name, scene};
}

const LOOKS=new Set(['meizhou','puxian','shiyin','mulan','shaolin']);
function validPresence(body,actor) {
 if(!only(body,['token','pose','look','seat'])||!Array.isArray(body.pose)||body.pose.length!==7||
  !Array.isArray(body.look)||body.look.length!==3||body.look[0]!=='a'||!Number.isSafeInteger(body.look[1])||
  body.look[1]<0||!LOOKS.has(body.look[2]))return false;
 const [scene,seq,x,y,z,yaw,ground]=body.pose;
 if(!SCENES.has(scene)||scene===null||scene!==actor.scene||!Number.isSafeInteger(seq)||seq<1||
  ![x,y,z,yaw].every(Number.isFinite)||Math.max(Math.abs(x),Math.abs(y),Math.abs(z))>1000||
  Math.abs(yaw)>2*Math.PI+.001||(ground!==0&&ground!==1))return false;
 const seat=body.seat;
 if(!Array.isArray(seat)||seat.length!==7||seat[0]!=='s'||seat[1]!==scene||seat[2]!==seq)return false;
 const [, , ,flag,syaw,h,id]=seat;
 if(flag===0)return syaw===0&&h===0&&id===null;
 return flag===1&&Number.isFinite(syaw)&&Math.abs(syaw)<=2*Math.PI+.001&&Number.isFinite(h)&&h>=.2&&h<=1.05&&
  (id===null||(typeof id==='string'&&/^[A-Za-z0-9_-]{1,64}$/.test(id)));
}
function presenceFor(room,actor,t){
 return [...room.players.values()].filter(p=>p!==actor&&p.presence?.at>t-2000&&p.scene===actor.scene&&p.presence.pose[0]===actor.scene)
  .map(p=>({from:p.id,pose:p.presence.pose,look:p.presence.look,seat:p.presence.seat}));
}
function validSignal(type, data) {
  if (type === 'offer' || type === 'answer') {
    if (!only(data,['type','sdp']) || data.type !== type || typeof data.sdp !== 'string') return false;
    // WebRTC data channels only. Never negotiate audio/video tracks.
    const lines = data.sdp.split(/\r\n|\n|\r/);
    const media = lines.filter(s => s.startsWith('m='));
    return lines[0] === 'v=0' && media.length === 1 &&
      /^m=application \d+ (?:UDP\/|TCP\/)?DTLS\/SCTP (?:webrtc-datachannel|\d+)$/.test(media[0]);
  }
  if (type !== 'ice' && type !== 'candidate') return false;
  if (!only(data,['candidate','sdpMid','sdpMLineIndex','usernameFragment'])) return false;
  return typeof data.candidate === 'string' && data.candidate.length < 2048 &&
    (data.candidate === '' || /^candidate:[^\r\n]+$/.test(data.candidate)) &&
    [data.sdpMid,data.usernameFragment].every(x => x == null || (typeof x === 'string' && x.length <= 256)) &&
    (data.sdpMLineIndex == null || (Number.isInteger(data.sdpMLineIndex) && data.sdpMLineIndex >= 0 && data.sdpMLineIndex < 65536));
}

export function createRoomServer({now = Date.now, publicOrigin, stunUrl, turnUrls = [], turnSecret} = {}) {
  const publicURL = publicOrigin ? new URL(publicOrigin) : null;
  if (publicURL && (publicURL.protocol !== 'https:' || publicURL.origin !== publicOrigin)) throw new Error('PUBLIC_ORIGIN must be an HTTPS origin without a trailing slash');
  if (stunUrl && !/^stuns?:[^\s,]+$/i.test(stunUrl)) throw new Error('Invalid STUN_URL');
  if (turnUrls.length && (!turnSecret || turnSecret.length < 24 || turnUrls.some(x => !/^turns?:[^\s,]+$/i.test(x)))) throw new Error('Invalid TURN configuration');
  function iceFor(id,t) {
    const ice = [{urls:stunUrl || 'stun:stun.l.google.com:19302'}];
    if (turnUrls.length) {
      const username = Math.ceil((t+MAX_AGE+15*60_000)/1000)+':'+id;
      ice.push({urls:turnUrls,username,credential:createHmac('sha1',turnSecret).update(username).digest('base64')});
    }
    return ice;
  }
  const rooms = new Map(), counters = new Map();
  function remove(room, id) {
    room.players.delete(id);
    for (const player of room.players.values()) player.queue = player.queue.filter(m => m.from !== id);
    if (!room.players.size) rooms.delete(room.code);
    // Insertion order of players defines succession; current oldest is always host.
  }
  function sweep(time) {
    for (const [code, room] of rooms) {
      if (time - room.created >= MAX_AGE) { rooms.delete(code); continue; }
      for (const p of room.players.values()) if (time - p.last >= IDLE) remove(room,p.id);
    }
    for (const [ip, c] of counters) if (time >= c.until) counters.delete(ip);
  }
  function rate(ip, entry) {
    const t = now();
    let c = counters.get(ip);
    if (!c || t >= c.until) {
      if (counters.size >= 256 && !c) fail(429,'busy');
      counters.set(ip, c = {until:t+60_000, requests:0, entries:0});
    }
    if (++c.requests > 7200 || (entry && ++c.entries > 48)) fail(429,'slow_down');
  }

  async function handle(req,res) {
    const {host,origin} = req.headers, {localAddress:local, localPort:port, remoteAddress:ip} = req.socket;
    const suffix = port === 80 ? '' : ':'+port;
    const matchHost = host === local+suffix || (local === '127.0.0.1' && host === 'localhost'+suffix);
    const proxied = !!(publicURL && local === '127.0.0.1' && ip === '127.0.0.1' &&
      host === publicURL.host && req.headers['x-forwarded-proto'] === 'https' && isIP(req.headers['x-real-ip'] ?? ''));
    const expectedOrigin = proxied ? publicURL.origin : 'http://'+host;
    if ((!proxied && (!privateIP(local) || !privateIP(ip) || !matchHost)) ||
        (origin !== undefined && origin !== expectedOrigin)) fail(403,'origin_denied');
    if (proxied && origin === undefined && !['GET','HEAD'].includes(req.method) && req.headers['sec-fetch-site'] !== 'same-origin')
      fail(403,'origin_required');
    const [path] = req.url.split('?'), method = req.method;
    if (path === '/' || path === '/index.html') {
      if (method !== 'GET' && method !== 'HEAD') fail(405,'method_not_allowed');
      let html = await readFile(HTML).catch(() => fail(503,'build_dist_first'));
      if (proxied && publicURL.hostname === 'putian.jayke0919.top') {
        html = Buffer.from(html.toString('utf8').replace('<!--PUTIAN_ICP_FOOTER-->', ICP_FOOTER),'utf8');
      }
      res.writeHead(200, {'Content-Type':'text/html; charset=utf-8','Content-Length':html.length});
      return res.end(method === 'HEAD' ? undefined : html);
    }
    const route = /^\/p2p\/rooms(?:\/([A-HJ-NP-Z2-9]{6})(?:\/(join|signals|profile|presence))?)?$/.exec(path);
    if (!route) fail(404,'not_found');
    if (req.headers['sec-fetch-site'] && req.headers['sec-fetch-site'] !== 'same-origin') fail(403,'origin_denied');
    const [, code, action] = route, entry = !code || action === 'join';
    if (!(method === 'POST' && (entry || action)) && !(method === 'DELETE' && code && !action) &&
        !(method === 'GET' && action === 'signals')) fail(405,'method_not_allowed');
    rate(proxied ? req.headers['x-real-ip'] : ip,entry);
    const body = method === 'POST' ? await json(req) : null;
    if(action==='presence'&&req.headers['content-length']&&Number(req.headers['content-length'])>800)fail(413,'too_large');
    const t = now();
    sweep(t); // check capacity and expiry after awaiting the entire body; no races below.
    let room = rooms.get(code);
    if (code && !room) fail(404,'room_not_found');
    if (entry) {
      if (!only(body,['name','scene'])) fail(400,'invalid_profile');
      const info = profile(body);
      if (!code) {
        if (rooms.size >= 24) fail(503,'room_limit');
        let id;
        do { id = Array.from({length:6},()=>ALPHABET[randomInt(ALPHABET.length)]).join(''); } while (rooms.has(id) || !/[A-Z]/.test(id) || !/[2-9]/.test(id));
        room = {code:id, created:t, players:new Map()};
        rooms.set(id,room);
      }
      if (room.players.size >= 8) fail(409,'room_full');
      const player = {id:randomBytes(12).toString('hex'), token:randomBytes(24).toString('base64url'),
        ...info, last:t, queue:[]};
      room.players.set(player.id,player);
      return send(res,{code:room.code,token:player.token,playerId:player.id,presenceProtocol:1,...(proxied?{iceServers:iceFor(player.id,t)}:{})});
    }
    const token = body ? body.token : new URLSearchParams(req.url.slice(path.length)).get('token');
    const members = [...room.players.values()];
    const actor = members.find(p => p.token === token);
    if (!actor) fail(403,'invalid_token');
    if (method === 'DELETE') {
      remove(room,actor.id);
    } else if (method === 'GET') {
      actor.last = t;
      const signals = actor.queue.splice(0).map(({from,type,data})=>({from,type,data}));
      return send(res,{signals,players:members.map(({id,name,scene})=>({id,name,scene})),hostId:members[0].id});
    } else if (action === 'presence') {
      if(!validPresence(body,actor))fail(400,'invalid_presence');
      if(actor.presence){
        if(body.pose[1]<=actor.presence.pose[1])return send(res,{presence:presenceFor(room,actor,t)});
        if(t-actor.presence.at<120)fail(429,'slow_down');
      }
      actor.last=t;actor.presence={at:t,pose:body.pose,look:body.look,seat:body.seat};
      return send(res,{presence:presenceFor(room,actor,t)});
    } else if (action === 'profile') {
      if (!only(body,['token','name','scene']) || !('name' in body || 'scene' in body)) fail(400,'invalid_profile');
      Object.assign(actor,profile(body,actor),{last:t});
      return send(res,{ok:true,name:actor.name,scene:actor.scene});
    } else {
      const {to,type,data} = body;
      if (!only(body,['token','to','type','data']) || !validSignal(type,data)) fail(400,'invalid_signal');
      const recipient = room.players.get(to);
      if (!recipient || recipient === actor) fail(400,'invalid_recipient');
      const queue = recipient.queue, bytes = Buffer.byteLength(JSON.stringify(data));
      if (queue.length >= 64 || queue.reduce((s,m)=>s+m.bytes,bytes) > 512*1024) fail(429,'queue_full');
      queue.push({from:actor.id,type,data,bytes});
      actor.last = t;
    }
    send(res,{ok:true});
  }

  const server = createServer({requestTimeout:10_000, headersTimeout:8_000, maxHeaderSize:8192}, (req,res)=>{
    res.setHeader('Cache-Control','no-store');
    res.setHeader('Referrer-Policy','no-referrer');
    res.setHeader('X-Content-Type-Options','nosniff');
    res.setHeader('X-Frame-Options','DENY');
    res.setHeader('Cross-Origin-Resource-Policy','same-origin');
    res.setHeader('Permissions-Policy','camera=(), microphone=(), geolocation=()');
    handle(req,res).catch(e=>{
      if (!req.complete) { res.setHeader('Connection','close'); req.resume(); }
      send(res,{error:e.error || 'server_error', reason:e.reason}, e.status || 500);
    });
  });
  server.maxConnections = 128;
  const timer = setInterval(()=>sweep(now()),15_000).unref();
  server.once('close',()=>clearInterval(timer));
  return server;
}

function isCommandLineEntry() {
  try { return !!process.argv[1] && realpathSync(process.argv[1])===realpathSync(fileURLToPath(import.meta.url)); }
  catch { return false; }
}

if (isCommandLineEntry()) {
  let host = '127.0.0.1', port = Number(process.env.PORT || 4173);
  for (let i=2; i<process.argv.length; i+=2) {
    if (process.argv[i] === '--host') host = process.argv[i+1];
    else if (process.argv[i] === '--port') port = Number(process.argv[i+1]);
    else throw new Error('参数：--host 127.0.0.1 或 0.0.0.0，--port 4173');
  }
  if (!['127.0.0.1','0.0.0.0'].includes(host) || !Number.isInteger(port) || port<1 || port>65535)
    throw new Error('主机或端口无效');
  const publicOrigin=process.env.PUBLIC_ORIGIN;
  if (publicOrigin && host !== '127.0.0.1') throw new Error('Public mode requires a loopback listener behind HTTPS');
  const rtcOptions={publicOrigin,stunUrl:process.env.STUN_URL,turnUrls:(process.env.TURN_URLS || '').split(',').map(s=>s.trim()).filter(Boolean),turnSecret:process.env.TURN_SECRET};
  const lan = host === '0.0.0.0';
  if (lan) console.log('已选择局域网 HTTP，仅限可信私网。不要开放公网端口或转发。');
  createRoomServer(rtcOptions).listen(port,host,()=>{
    console.log('本机：http://127.0.0.1:'+port+'/');
    if (lan) console.log('同一私网的设备：http://电脑的局域网IPv4:'+port+'/');
  });
}
