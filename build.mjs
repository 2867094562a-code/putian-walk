import { build } from 'esbuild';
import fs from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, basename } from 'node:path';
process.chdir(dirname(fileURLToPath(import.meta.url)));
const draft=process.env.PREVIEW_PARTIAL==="1";
const materialProof=process.argv.includes('--materials')||process.env.PUTIAN_QA_MATERIALS==='1';
const anchorProof=process.argv.includes('--qa')||materialProof||process.env.PUTIAN_QA_ANCHORS==='1';
const field=process.argv.includes('--field');
const output=field?(anchorProof?'quality/field-proof':'dist/field'):anchorProof?(materialProof?'quality/materials':'quality/anchor-proof'):draft?'quality/preview':process.argv.includes('--coast')?'dist/coast':process.argv.includes('--next')?'dist/next':'dist';
const plugins=draft?[{name:'absent-preview',setup(b){
 b.onResolve({filter:/^\.\/scenes\/[a-z]+\.js$/},args=>{
   if(!existsSync(args.resolveDir+'/'+args.path))return {path:args.path,namespace:'missing'};
 });
 b.onLoad({filter:/.*/,namespace:'missing'},()=>({contents:"export function build(){throw new Error('module pending')}"}));
}}]:[];
const bundle=await build({entryPoints:['src/app.js'],plugins,bundle:true,write:false,minify:true,legalComments:'inline',format:'iife',target:'es2020',define:{__ANCHOR_PROOF__:JSON.stringify(anchorProof)},loader:{'.mp3':'dataurl','.ogg':'dataurl','.wav':'dataurl','.mp4':'dataurl','.webm':'dataurl','.jpg':'dataurl','.png':'dataurl','.svg':'dataurl','.webp':'dataurl','.css':'text'}});
const read=f=>fs.readFile(f,'utf8');
const [shell,style,license]=await Promise.all([read('src/index.html'), read('src/style.css'),read('node_modules/three/LICENSE')]);
const html=shell.replace('/*STYLE*/',()=>style).replace('/*SCRIPT*/',()=>('/*! Three.js r171\n'+license+' */\n'+bundle.outputFiles[0].text.replace(/<\/script/gi,'<\\/script')));
await fs.mkdir(output,{recursive:true});
await fs.writeFile(output+'/index.html',html);
console.log('Ready:',output+'/index.html',Buffer.byteLength(html),'bytes');
