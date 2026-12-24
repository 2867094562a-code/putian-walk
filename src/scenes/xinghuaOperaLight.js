// Real local downlights with a fixed shader cost; keep fixtures on beams,
// keep the cones indoors or in the back court, and never add a collider.
export function operaLights(T,group,low){
 const items=[];
 function add(name,from,to,{color=0xffddbb,power,day=0,range,angle,body=.102}){
  const light=new T.SpotLight(color,0,range,angle,.57,2);
  light.name=name;
  light.castShadow=false;
  light.position.fromArray(from);
  light.target.position.fromArray(to);
  group.add(light,light.target);
  const axis=light.target.position.clone().sub(light.position).normalize();
  const fixture=new T.Group();
  fixture.name=name+' · 灯具';
  fixture.position.copy(light.position);
  fixture.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),axis);
  const shade=new T.Mesh(new T.CylinderGeometry(body,body*.75,body*.92,low?8:12),
   new T.MeshStandardMaterial({color:0x51403a,metalness:.15,roughness:.62}));
  shade.position.y=-body*.41;
  fixture.add(shade);
  const glass=new T.Mesh(new T.CircleGeometry(body*.8,low?8:12),
   new T.MeshBasicMaterial({color:0x6f6459,side:T.DoubleSide}));
  glass.position.y=body*.058;
  glass.rotation.x=-Math.PI/2;
  fixture.add(glass);group.add(fixture);
  items.push({light,glass,power,day});
 }
 const dusk=new T.Color(0x6f6459),warm=new T.Color(0xffdfa8);
 let last=-1;
 return {
  add,
  setNight(n){
   if(Math.abs(last-n)<.0002)return;last=n;
   // Light comes up continuously with the village lamps. Keep the little
   // indoor stage usable in daylight as well as after dusk.
   const amount=Math.pow(Math.max(0,Math.min(1,n)),1.24);
   for(const {light,glass,power,day} of items){
    light.intensity=day+power*amount;
    glass.material.color.copy(dusk).lerp(warm,.18*Math.min(1,day)+.81*amount);
   }
  }
 };
}
