// Light washes are evaluated on the real surfaces in linear colour. Each
// envelope is local to the building, so moving through the gate or behind
// the wall does not carry the pools of light with the viewer.
const tower=`
vec3 courtWash(vec3 p,vec3 albedo){
  float x=abs(p.x), dz=abs(p.z-26.72), h=p.y;
  if(x>21.||dz>13.||h>17.||h<-.3)return vec3(0.);
  vec3 incandescent=vec3(1.,.51,.18);
  vec3 paper=vec3(1.,.121,.023);
  vec3 L=vec3(0.);
  float bay=x-3.51556*clamp(floor(x/3.51556+.5),1.,4.);
  if(h>5.46 && x<18.8 && dz>1.8){
    // Deep eaves above the red lanterns and a second row of lit lattice.
    float arc=pow(min(x/17.395,1.),8.);
    float r=abs(h-9.77-.245*arc), upper=abs(h-13.29-.329*arc);
    float fascia=exp(-3.3*r-1.1*abs(dz-4.55))+exp(-3.7*upper-1.19*abs(dz-3.93));
    float paperGlow=1./(1.+2.18*bay*bay+1.68*sq(h-8.58)+1.27*sq(dz-3.73));
    float windows=smoothstep(2.13,2.45,dz)*(1.-smoothstep(3.,3.57,dz));
    float frame=exp(-1.34*sq(h-12.16))*(1.-smoothstep(13.52,16.,x))+.39*exp(-.87*sq(h-8.11));
    float light=windows*frame*(.66+1.52*max(0.,albedo.r));
    L+=incandescent*(fascia*(.29+albedo*2.14)+light*(.038+albedo*1.53));
    L+=paper*paperGlow*(albedo*2.46+.079);
    L+=incandescent*albedo*(.42*exp(-.81*sq(h-6.03))+.25*exp(-1.4*sq(h-11.26)));
    float cap=1.-smoothstep(14.15,16.42,x);
    L+=incandescent*albedo*.75*cap*exp(-.55*abs(h-13.75));
    L*=smoothstep(1.8,2.22,dz)*smoothstep(5.46,5.79,h)*(1.-smoothstep(17.5,18.8,x));
  }
  if(h<5.83){
    // Uplights are attached to the southern street face. Leave the dark
    // central arch intact. A weaker return light follows the inner facade.
    float wall=exp(-1.17*abs(dz-4.2))*smoothstep(2.1,2.52,x);
    wall=max(wall,.69*exp(-.93*abs(dz-6.64))*smoothstep(13.4,14.28,x));
    float uplight=exp(-.53*max(0.,h-.32))*exp(-sq(bay)/(.76+.63*h));
    float red=wall*(.32+.154*exp(-.86*abs(h-5.55))+1.57*uplight);
    L+=(albedo*vec3(.91,.52,.26)+vec3(.045,.013,.006))*red*(p.z>26.72?1.:.52)*(1.-smoothstep(5.29,5.83,h));
    vec2 toArch=vec2(max(0.,x-1.72),h-4.53);
    L+=incandescent*(.12+albedo)*exp(-.79*dot(toArch,toArch)-.78*abs(dz-4.14))*(1.-smoothstep(5.3,5.83,h));
    if(p.z>30.&&h<1.6){
      float lamppost=min(abs(x-9.5),abs(x-19.3));
      float street=exp(-.073*sq(lamppost)-.122*sq(p.z-33.42));
      float sill=smoothstep(1.3,4.2,x)*exp(-.25*sq(p.z-31.6));
      L+=(albedo+.035)*(incandescent*.75*street+paper*.58*sill)*(1.-smoothstep(.06,1.6,h))*smoothstep(30.,31.2,p.z);
    }
  }
  return L;
}`;
const island=`
vec3 courtWash(vec3 p,vec3 albedo){
  float x=abs(p.x), h=p.y;
  vec3 amber=vec3(1.,.49,.158);
  vec3 L=vec3(0.);
  if(x<12. && p.z>7. && p.z<20. && h<8.){
    float bay=x<3.53?2.20:(x<6.43?4.805:8.01);
    float y=bay<3.?3.2:(bay<6.?2.58:2.16);
    vec3 delta=vec3(x-bay,h-y,p.z-13.52);
    float lamp=1./(1.+dot(delta,delta)*1.17);
    float tiles=exp(-.37*sq(p.z-13.3)-.91*sq(h-(y+1.65)));
    float banner=exp(-.64*sq(x-2.39)-.28*sq(h-1.7)-.65*sq(p.z-15.57));
    float falloff=(1.-smoothstep(10.,12.,x))*smoothstep(7.,10.,p.z)*(1.-smoothstep(17.,20.,p.z));
    L+=amber*(lamp*1.81+tiles*.69+banner*.69)*(albedo+.024)*falloff;
  }
  if(x<20. && abs(p.z+7.64)<7.){
    float bay=x-3.72*clamp(floor(x/3.72+.5),1.,3.);
    vec3 d=vec3(bay,h-8.07,p.z+7.64);
    float silk=2.8/(1.+.95*dot(d,d));
    float tablet=exp(-.072*sq(x)-.53*sq(h-9.35)-.49*sq(p.z+5.3));
    float tile=.73*exp(-.17*sq(p.z+6.53)-.087*sq(h-11.4));
    L+=(albedo+.017)*amber*(silk+tile+.67*tablet)*(1.-smoothstep(5.,7.,abs(p.z+7.64)));
  }
  if(x<5. && p.z>-.6 && p.z<7.1){
    float stair=exp(-.88*sq(x-3.49)-.092*sq(p.z-3.2));
    L+=amber*albedo*stair*1.33*smoothstep(-.6,.61,p.z)*(1.-smoothstep(5.77,7.1,p.z));
  }
  return L;
}`;
const gorge=`
vec3 courtWash(vec3 p,vec3 albedo){
  if(p.y>5.||p.y<-1.4)return vec3(0.);
  vec2 a=p.xz-vec2(4.2,12.83),b=p.xz-vec2(-.1,8.16),c=p.xz-vec2(9.55,-1.84);
  float r=min(dot(a,a),min(dot(b,b),dot(c,c)));
  float glow=exp(-5.4*r-14.*sq(p.y-1.61));
  float wood=exp(-.239*r-.37*sq(p.y-.84));
  return glow*vec3(1.44,.17,.018)+wood*(albedo+.052)*vec3(.91,.421,.145);
}`;
const pagoda=`
vec3 courtWash(vec3 p,vec3 albedo){
  vec2 d=abs(p.xz-vec2(10.4,0.));
  float r=length(d),h=max(0.,p.y);
  if(r>9.3||h>30.||p.y<-.1)return vec3(0.);
  // Trace the axis of each of the eight stone faces, also on the paving.
  float axis=min(min(d.x,d.y),abs(d.x-d.y)*.70710678);
  float taper=1.-smoothstep(6.17,9.3,r);
  float pool=exp(-sq(r-6.13)*.7-sq(axis)*.79-h*.87);
  float beam=exp(-sq(axis)/(.65+.23*h)-h*.193);
  float crown=exp(-sq(h-5.2)*.52)+.48*exp(-sq(h-10.64)*.78);
  float bounce=.24*exp(-.094*h)+.075*crown;
  vec3 light=vec3(1.,.59,.249)*(.46*pool+.98*beam+bounce);
  return (albedo+.008)*light*taper*smoothstep(2.65,4.15,r);
}`;
const gate=`
vec3 courtWash(vec3 p,vec3 albedo){
  float x=abs(p.x),h=p.y,dz=abs(p.z-24.04);
  float illumination=0.;
  if(x<10.6&&dz<5.9&&h<9.){
    float post=min(abs(x-2.78),abs(x-7.17));
    float spot=exp(-.34*abs(h-.5)-.82*sq(post)-.59*dz*dz);
    float tablet=exp(-.022*sq(x)-.6*sq(h-5.16)-.51*dz*dz);
    float ribs=exp(-.069*sq(x-5.)-.63*sq(h-5.14)-.71*dz*dz);
    illumination=1.04*spot+.46*tablet+.19*ribs;
  }else if(x<13.&&p.z<10.&&p.z>0.){
    float arch=exp(-.59*sq(x-2.59)-.27*sq(h-4.36)-.21*sq(p.z-4.17));
    float eave=exp(-.018*sq(x)-.52*sq(h-7.48)-.25*sq(p.z-5.12));
    illumination=1.21*arch+.54*eave;
  }
  return (albedo+.013)*vec3(1.,.535,.214)*illumination;
}`;
const river=`
vec3 courtWash(vec3 p,vec3 albedo){
  if(p.y<-.76||p.y>4.)return vec3(0.);
  float illumination=0.;
  // Recessed pools below every third baluster, away from the weir crest.
  bool nearBank=p.z>0.;
  float bank=abs(p.z-(nearBank?5.28:-72.13));
  if(bank<4.4&&abs(p.x)<(nearBank?32.:16.)){
    float stepX=nearBank?7.12:7.488;
    float post=abs(p.x)-1.52;
    post-=stepX*clamp(floor(post/stepX+.5),0.,nearBank?4.:1.);
    float r=sq(post)+sq(bank);
    illumination=.64*exp(-.74*r-.64*sq(p.y-.24))+2.15*exp(-17.*r-26.*sq(p.y-.91));
  }
  if(p.x< -62.&&p.z<11.&&p.z> -79.5){
    float along=(10.9-p.z)/10.027778;
    float dist=abs(p.x+66.5+.6*along);
    float pier=10.027778*(along-floor(along+.5));
    illumination=.91*exp(-.23*sq(pier)-.38*sq(dist)-.49*sq(p.y-2.13));
  }
  return (albedo+.042)*vec3(1.,.548,.198)*illumination;
}`;
const buildings={xinghua:tower,mazu:island,jiulihu:gorge,guanghua:pagoda,shaolin:gate,mulan:river};
export function lightWash(id){
  if(!buildings[id])return '';
  return 'uniform float lanternLevel;\nfloat sq(float q){return q*q;}\n'+buildings[id];
}
