// Local teaching model. The two independent branches do not share the
// progress of a common animated texture or change the outdoor river.
const sat=x=>Math.min(1,Math.max(0,x));
const toward=(x,y,n)=>Math.abs(y-x)<=n?y:x+Math.sign(y-x)*n;
export function mulanIrrigation(){
 const open=[false,false],flood=[0,0];
 let feed=0;
 const active=()=>open[0]||open[1];
 return {
  active,open,flood,get feed(){return feed},
  toggle(i){open[i]=!open[i];return open[i]},
  both(on){open[0]=open[1]=Boolean(on)},
  tick(dt){
   if(!Number.isFinite(dt))return;
   const t=Math.max(0,Math.min(.10,dt));
   feed=toward(feed,Number(active()),t*(active()?.68:.58));
   for(let i=0;i<2;i++){
    const target=open[i]?sat((feed-.075)*1.17):0;
    flood[i]=toward(flood[i],target,t*(open[i]?(i?.43:.51):.32+i*.045));
   }
  },
  front(i,row){return sat((flood[i]-.042-row*.254)*4.8)},
  wet(i,row){return sat((flood[i]-.151-row*.254)*3.14)}
 };
}
