// Run from any directory with Node.js and FFmpeg. Inputs are the original
// tangent +Y bakes in the project. No network, survey images or photo sources.
import {mkdirSync,statSync,writeFileSync,readFileSync} from 'node:fs';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {join} from 'node:path';
import assert from 'node:assert/strict';
import {waterReliefAtlas as water} from '../src/materials/assets/water-v18-atlas-inline.js';
import {v18CoastBakes as coast} from '../src/materials/assets/v18-coast/baked-inline.js';
import {integrate} from './v31-integrate.mjs';
import {procedural} from './v31-fields.mjs';
const src=fileURLToPath(new URL('../src/materials/',import.meta.url));
const dst=join(src,'v31'),album=fileURLToPath(new URL('./V31_材质贴图/',import.meta.url));
for(const dir of [dst,album])mkdirSync(dir,{recursive:true});
function run(app,args,input){
 const result=spawnSync(app,args,{input,windowsHide:true,maxBuffer:8e6});
 if(result.status!==0)throw new Error(result.error||result.stderr.toString());
 return result.stdout;
}
function decode(data){
 const read=['-v','error','-i','pipe:0'];
 const dimensions=run('ffprobe',[...read,'-select_streams','v:0','-show_entries','stream=width,height','-of','csv=p=0'],data);
 const [w,h]=dimensions.toString().trim().split(',').map(Number);
 const rgb=run('ffmpeg',[...read,'-frames:v','1','-f','rawvideo','-pix_fmt','rgb24','pipe:1'],data);
 assert.equal(rgb.length,w*h*3);
 return {w,h,rgb};
}
function encode(file,bytes,w,h,format){
 const webp=file.endsWith('.webp');
 const filters=webp?['-vf','format=bgra','-c:v','libwebp','-lossless','1','-compression_level','6']:['-c:v','png'];
 run('ffmpeg',['-v','error','-y','-f','rawvideo','-pix_fmt',format,'-s',w+'x'+h,'-i','pipe:0',...filters,'-frames:v','1',file],bytes);
}
const assets={
 brick:['红砖','兴化府县巷与湄洲门楼','old-brick-n.webp',{wavelength:110}],
 granite:['条石砌墙','湄洲祖庙石阶立面','granite-n.webp',{wavelength:126}],
 wood:['杉木','天后殿木作、莆阳书房','cedar-n.webp',{wavelength:88}],
 tile:['筒瓦','湄洲门楼、兴化古街','clay-tile-n.webp'],
 templeRoof:['寺院灰瓦','广化寺和南少林主殿','temple-grey-tile-n.webp'],
 rock:['风化石','峡谷与河岸散石','weathered-rock-n.webp',{wavelength:100}],
 stone:['整石','寺院石阶、院落铺地',null,{scale:.0125}],
 plaster:['朱红抹灰','古谯楼正立面',null,{scale:.006}],
 column:['盘龙石柱','湄洲天后殿',coast.column.normal,{aspect:1.41/6.035}],
 lacquer:['朱漆柱','湄洲天后殿檐下','assets/mazu-wood-column-v30-n.png',{aspect:.28,wrap:false,wavelength:88}],
 ashlar:['券洞条石','古谯门洞壁',coast.ashlar.normal,{aspect:1.216/.844}],
 arch:['券拱边石','古谯门拱圈',coast.arch.normal,{aspect:11.89/.194,wrap:false,wavelength:115}],
 tower:['释迦文佛塔','广化寺石塔','assets/guanghua-temple-v18-normal.webp',{atlas:'guanghua',wrap:false}],
 gate:['山门石柱','南山广化寺','assets/guanghua-gate-N-256.webp',{aspect:.19,wrap:false,wavelength:128}],
 paifang:['寺前牌坊','南少林寺','assets/shaolin-temple-v18-normal.webp',{atlas:'shaolin',wrap:false}],
 plinth:['石刻底座','南少林寺展陈','assets/shaolin-plinth-v30-normal.webp',{wrap:false,wavelength:132}],
 ravine:['峡谷岩石','九鲤湖谷底与潭边',water.ravine[0]],
 slate:['深色板岩','九鲤湖双瀑崖壁','assets/v30-jiuli-slate-normal.png',{wavelength:247}],
 wetwalk:['湿木栈板','九鲤湖临水步道',water.wetwalk[0],{wavelength:146}],
 weir:['堰体石料','木兰陂圭头和护坦',water.weir[0]],
 bank:['岸石','木兰陂岸线与石道',water.bank[0]],
 mulanCut:['水工花岗岩','木兰陂北岸重力坝','assets/mulan-v30-normal.webp',{wavelength:102}]
};
const manifest={},imports=[],entries=[];
for(const [key,[title,place,input,options={}]] of Object.entries(assets)){
 let W,H,normal,field,metrics=[];
 if(input){
  const file=input.startsWith('data:')?Buffer.from(input.split(',')[1],'base64'):readFileSync(join(src,input));
  ({w:W,h:H,rgb:normal}=decode(file));
  field=Buffer.alloc(W*H);
  const charts=options.atlas?JSON.parse(readFileSync(join(src,'assets/',options.atlas+'-temple-v18-bake.json'))).charts:null;
  // Integrate all four charts separately, using the sculpt's own aspect
  // ratio. Blender's first chart starts at the bottom left of its atlas.
  for(const [i,part] of (charts||[null]).entries()){
   const w=part?W/2:W,h=part?H/2:H,ox=(i%2)*w,oy=part?(1-(i>>1))*h:0;
   const {data,...stats}=integrate(normal,W,H,{...options,w,h,ox,oy,
     aspect:part?part.width_m/part.height_m:options.aspect});
   for(let y=0;y<h;y++)data.copy(field,(oy+y)*W+ox,y*w,(y+1)*w);
   metrics.push({chart:part?.key??key,...stats});
  }
 }else{
  W=H=256;({normal,height:field}=procedural(key,W,options.scale));
 }
 const mean=+(field.reduce((n,v)=>n+v,0)/(255*W*H)).toFixed(4);
 encode(join(album,key+'-Normal-OpenGL.png'),normal,W,H,'rgb24');
 encode(join(album,key+'-Height.png'),field,W,H,'gray');
 // A single-channel R8 height for the existing normal. Only the two new
 // procedural surfaces store normal XY and height in one combined bitmap.
 const file=join(dst,key+'.webp'),packed=Buffer.alloc(W*H*3);
 for(let i=0;i<field.length;i++){
   packed[3*i]=input?field[i]:normal[3*i];
   packed[3*i+1]=input?field[i]:normal[3*i+1];
   packed[3*i+2]=field[i];
 }
 encode(file,packed,W,H,'rgb24');
 assert(decode(readFileSync(file)).rgb.equals(packed),'Lossless packing check failed for '+key);
 const bytes=statSync(file).size;
 manifest[key]={title,place,W,H,mean,bytes,wrap:options.wrap!==false,method:input?'normal-integration':'procedural',
   depthPerUV:options.scale,metrics};
 imports.push("import "+key+" from './"+key+".webp';");
 entries.push('  '+key+': ['+[key,W,H,mean,Number(!input),Number(options.wrap===false)].join(',')+'],');
 console.log(key,W+'x'+H,bytes,metrics.map(r=>r.slopeMatch).join(' / '));
}
writeFileSync(join(album,'maps.json'),JSON.stringify(manifest,null,2)+'\n');
const list=Object.entries(manifest).map(([key,m])=>[key,m.title,m.place,m.W,m.H,m.method,m.wrap]);
writeFileSync(join(album,'catalog.js'),'const catalogue='+JSON.stringify(list,null,1)+';\n');
writeFileSync(join(dst,'index.js'),['// Generated by art/v31-relief.mjs. URL, width, height, mean, packed XY, clamped.',...imports,'','export const dataMaps={',...entries,'};',''].join('\n'));
console.log('Verified maps:',list.length,'bytes',Object.values(manifest).reduce((n,r)=>n+r.bytes,0));
