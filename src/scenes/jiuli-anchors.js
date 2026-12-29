// Shared by the curtain, spray and basin shader. Coordinates are in the
// condensed scene, not geographic measurements. The lateral brook makes
// two small ledge contacts before reaching the pool.
export const falls=Object.freeze({
  main:Object.freeze({x:-3.18,z:-16.53,h:20.81,w:3.66,dx:3.09,run:4.19,step:0}),
  side:Object.freeze({x:8.61,z:-31.89,h:24.83,w:2.18,dx:-.86,run:3.52,step:.93})
});
export const landing=d=>[d.x+d.dx,d.z+d.run+d.step];
