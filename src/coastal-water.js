// Both views use the same world-space ripples. Domain warping breaks up the
// parallel bands of a single sine train. Derivatives roll off glints at
// grazing angles before they become lines of flickering pixels.
export const coastalWater=`
float coastNoise(vec2 p){
 vec2 a=floor(p),b=fract(p);
 b=b*b*(3.-2.*b);
 vec4 u=a.x+vec4(0.,1.,0.,1.)+(a.y+vec4(0.,0.,1.,1.))*137.;
 u=fract(u*.1031);
 u*=u+33.33; u*=u+u;
 u=fract(u);
 return mix(mix(u.x,u.y,b.x),mix(u.z,u.w,b.x),b.y);
}
vec3 coastRipples(vec2 point,float t,float dist){
 vec2 p=point*.78;
 float n=coastNoise(p*.41+vec2(t*.186,-.24*t));
 float q=coastNoise(p*vec2(.76,1.18)-vec2(.34*t,t*.67));
 float wave=sin(p.x*.838+p.y*1.166-1.45*t+4.8*n);
 float crossWave=cos(p.y*2.19-p.x*1.71-1.73*t+2.9*q);
 float ripple=cos(4.3*p.y+2.36*p.x-3.7*t+3.88*q+.8*wave);
 float cap=coastNoise(p*vec2(3.1,5.47)+vec2(1.13*wave,.52*crossWave-1.64*t));
 float near=1.-smoothstep(21.,102.,dist);
 float fade=1.-smoothstep(.19,1.04,length(fwidth(p)));
 float swell=.64*wave+.23*crossWave+.13*ripple;
 float detail=(cap-.5)*.81+.34*ripple;
 float flash=smoothstep(.53,.88,cap+.19*ripple)*smoothstep(.02,.86,crossWave+wave*.41+.7*q-.27);
 return vec3(swell*(.55+.45*near)+detail*fade*near,flash*fade*near,n);
}
`;
