// The drawer and wrapping table share a single bundle, never the other rooms.
const key='pt.lane.1.scent';
export const scentState={step:0,p:0,fromDrawer:false};
try{
 const o=JSON.parse(sessionStorage.getItem(key));
 if(Number.isInteger(o?.step)&&o.step>=0&&o.step<=4&&Number.isFinite(o.p)&&o.p>=0&&o.p<=1)Object.assign(scentState,{step:o.step,p:o.p,fromDrawer:!!o.fromDrawer})
}catch{}
export function takeScent(){
 if(scentState.step===4){scentState.step=0;scentState.p=0}
 scentState.fromDrawer=true;
 try{sessionStorage.setItem(key,JSON.stringify(scentState))}catch{}
}
