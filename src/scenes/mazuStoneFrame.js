// Dimensions in metres, local +Z towards the steps, +Y up. Work from
// the same landmarks for the carved surfaces, fittings and viewing axis.
// Reference for the proportions of the standing figure and its rocky foot:
// https://www.china8m.com/34098.html . The upper hand is around 9.47 m,
// the chin around 11.58 m and the top slab at 14.35 m above the terrace.
const top=14.3485,hip=7.25,neck=10.2,band=12.33;
const leg=(top-.81*(neck-hip)-.744*(band-neck)-.594*(top-band))/hip;
const ease=x=>{x=Math.min(1,Math.max(0,x));return x*x*(3-2*x)};
// Integrate a linear change of slope around each landmark. A fold which
// crosses from the mantle onto the robe keeps its tangent at the shoulder.
function ramp(x,w){
 if(x<=-w)return 0;
 return x>=w?x:(x+w)*(x+w)/(4*w);
}
export function height(y){
 return leg*y+(.81-leg)*ramp(y-hip,.59)-.066*ramp(y-neck,.39)-.15*ramp(y-band,.218);
}
export function breadth(y){
 return 1-.145*ease((y-1.1)/3.56)+.026*ease((y-6.08)/2.95)-.186*ease((y-9.3)/1.47)+.065*ease((y-11.95)/.64);
}
export function depth(y){
 return 1-.164*ease((y-1.13)/3.89)-.118*ease((y-9.47)/1.34);
}
export function locate(x,y,z){
 return [breadth(y)*x,height(y),depth(y)*z];
}
export function stoneFittings(k){
 function rod(a,b,r,color,n,end=r,caps=true){
  k.rod(locate(...a),locate(...b),r*breadth(a[1]),color,n,end*breadth(b[1]),caps);
 }
 return {rod};
}
