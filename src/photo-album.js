// Album data deliberately never use fetch, a service worker, or the room socket.
const DB='putian-camera-album-v1',TABLE='photographs';
export const ALBUM_LIMITS=Object.freeze({count:48,bytes:64*1024*1024,sessionCount:8,sessionBytes:20*1024*1024});
export function createLocalPhotoAlbum({storage=()=>globalThis.indexedDB}={}){
 let connection;
 const volatile=new Map();
 let writeTail=Promise.resolve();
 let status='unknown';
 const charge=x=>(x.blob?.size??0)+(x.thumb?.size??0);
 const request=r=>new Promise((resolve,reject)=>{
  r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error??Error('IndexedDB 请求失败'));
 });
 function serialized(action){
  const next=writeTail.then(action,action);writeTail=next.catch(()=>{});return next;
 }
 function db(){
  if(connection)return connection;
  connection=new Promise((resolve,reject)=>{
   let opening;
   try{opening=storage()?.open(DB,1);}catch(e){reject(e);return;}
   if(!opening){reject(Error('IndexedDB 不可用'));return;}
   const timeout=setTimeout(()=>reject(Error('IndexedDB 打开超时')),1800);
   opening.onupgradeneeded=()=>{
    if(!opening.result.objectStoreNames.contains(TABLE))opening.result.createObjectStore(TABLE,{keyPath:'id'});
   };
   opening.onsuccess=()=>{
    clearTimeout(timeout);
    const d=opening.result;d.onversionchange=()=>{d.close();connection=null;};resolve(d);
   };
   opening.onerror=opening.onblocked=()=>{clearTimeout(timeout);reject(opening.error??Error('IndexedDB 无法打开'));};
  }).catch(e=>{connection=null;status='session';throw e;});
  return connection;
 }
 async function inTable(mode,fn){
  const d=await db(),tx=d.transaction(TABLE,mode),table=tx.objectStore(TABLE);
  const completed=new Promise((resolve,reject)=>{
   tx.oncomplete=resolve;tx.onerror=tx.onabort=()=>reject(tx.error??Error('IndexedDB 事务失败'));
  });
  const result=await Promise.all([fn(table),completed]);
  status='local';return result[0];
 }
 function extractHeader(rec,savedLocally){
  const {blob,thumb,...meta}=rec;
  return {...meta,size:blob.size,savedLocally};
 }
 function useSession(rec){
  const pending=[...volatile.values()];
  if(pending.length>=ALBUM_LIMITS.sessionCount||pending.reduce((n,x)=>n+charge(x),0)+charge(rec)>ALBUM_LIMITS.sessionBytes){
   return 'full';
  }
  volatile.set(rec.id,rec);return 'session';
 }
 return {
  get status(){return status;},
  async list(){
   let rows=[];try{rows=await inTable('readonly',t=>request(t.getAll()));}catch{}
   const merged=new Map(rows.map(r=>[r.id,r]));
   for(const [id,p] of volatile)merged.set(id,p);
   return [...merged.values()].sort((a,b)=>b.created-a.created||b.id.localeCompare(a.id)).map(rec=>extractHeader(rec,!volatile.has(rec.id)));
  },
  async get(id,{thumbnail=false}={}){
   let p=volatile.get(id);
   if(!p)try{p=await inTable('readonly',t=>request(t.get(id)));}catch{}
   if(!p)return null;
   return thumbnail?(p.thumb??p.blob):{...p,savedLocally:!volatile.has(id)};
  },
  put(rec){
   return serialized(async()=>{
    try{
     const result=await inTable('readwrite',async t=>{
      const all=await request(t.getAll());
      if(all.length>=ALBUM_LIMITS.count||all.reduce((n,x)=>n+charge(x),0)+charge(rec)>ALBUM_LIMITS.bytes)return 'limit';
      await request(t.put(rec));return 'local';
     });
     if(result==='local')return result;
    }catch{}
    return useSession(rec);
   });
  },
  remove(id){
   return serialized(async()=>{
    if(volatile.delete(id))return true;
    try{await inTable('readwrite',t=>request(t.delete(id)));return true;}catch{return false;}
   });
  },
 };
}
