// Store only the physical keyboard codes for this walk. No storage is required
// for the game to run (e.g. private browsing or an embedded file:// viewer).
const defaults={
 forward:['前进','KeyW','ArrowUp'],left:['向左','KeyA','ArrowLeft'],
 backward:['后退','KeyS','ArrowDown'],right:['向右','KeyD','ArrowRight'],
 run:['加速','ShiftLeft','ShiftRight'],jump:['跳跃','Space'],
 interact:['互动 / 起身','KeyE'],
 reset:['回到起点','KeyR'],tour:['空中导览','KeyT'],map:['返回六景','KeyM'],
 lock:['锁定 / 释放鼠标','KeyL'],help:['游览说明','KeyH'],photo:['照片模式','KeyP']
};
const labels={
 Space:'空格',ArrowUp:'↑',ArrowLeft:'←',ArrowDown:'↓',ArrowRight:'→',
 ShiftLeft:'左 Shift',ShiftRight:'右 Shift',Enter:'回车',
 Minus:'-',Equal:'=',BracketLeft:'[',BracketRight:']',Backslash:'\\',
 Semicolon:';',Quote:"'",Backquote:'\x60',Comma:',',Period:'.',Slash:'/',
 Home:'Home',End:'End',PageUp:'PageUp',PageDown:'PageDown',Insert:'Insert',
 NumpadAdd:'小键盘 +',NumpadSubtract:'小键盘 -',NumpadMultiply:'小键盘 ×',
 NumpadDivide:'小键盘 ÷',NumpadDecimal:'小键盘 .',NumpadEnter:'小键盘回车'
};
for(let i=0;i<26;i++){const c=String.fromCharCode(i+65);labels['Key'+c]=c}
for(let i=0;i<=9;i++){labels['Digit'+i]=String(i);labels['Numpad'+i]='小键盘 '+i}
const names=Object.keys(defaults),key='putian.controls.v1';
const valid=code=>typeof code==='string'&&Object.prototype.hasOwnProperty.call(labels,code);
const original=()=>Object.fromEntries(names.map(id=>[id,[defaults[id][1],defaults[id][2]||'']]));
function read(){
 try{
  const saved=JSON.parse(localStorage.getItem(key)),seen=new Set(),map=original();
  for(const id of names){
   let pair=saved?.[id];
   // Older versions saved no camera shortcut. Preserve every existing key.
   if(id==='photo'&&saved&&pair===undefined){
    const code=['KeyP','KeyO','KeyG',...Object.keys(labels)].find(k=>!seen.has(k));
    pair=[code,''];
   }
   if(!Array.isArray(pair)||pair.length!==2||!valid(pair[0]))return original();
   for(const code of pair){
    if(code==='')continue;
    if(!valid(code)||seen.has(code))return original();
    seen.add(code);
   }
   map[id]=[...pair];
  }
  return map;
 }catch{return original()}
}
let keys=read();
const $=q=>document.querySelector(q);
export const bound=(code)=>code?names.find(id=>keys[id].includes(code)):undefined;
export const held=(pressed,id)=>keys[id].some(code=>code&&pressed.has(code));
export const label=id=>labels[keys[id][0]];
export function moveKeys(){
 const title=['forward','left','backward','right'].map(label);
 return title.join(title.every(k=>k.length===1)?'':' / ');
}
function shortcut(id){
 return keys[id].filter(Boolean).map(k=>{
  if(k.startsWith('Shift'))return 'Shift';
  if(k.startsWith('Key')||k.startsWith('Digit'))return labels[k];
  return k;
 }).join(' ');
}
export function keyboardPanel({canvas,refresh}){
 const box=$('#keySettings'),rows=$('#keyRows'),note=$('#bindNotice');
 const status=$('#bindingMessage'),swap=$('#swapKeys'),cancel=$('#cancelBind');
 const controls=[],guide=$('#guide');
 let active=null,conflict=null;
 function paint(){
  for(const el of controls){
   const id=el.dataset.bind,slot=+el.dataset.slot,editing=active?.el===el;
   const name=labels[keys[id][slot]]||'添加';
   el.textContent=editing?'按下新键':name;
   el.setAttribute('aria-label',defaults[id][0]+(slot?'备用键':'主键')+'：'+name);
   el.setAttribute('aria-pressed',String(editing));
   el.classList.toggle('empty',!editing&&!keys[id][slot]);
  }
  for(const el of document.querySelectorAll('[data-key]')){
   const id=el.dataset.key;
   el.textContent=id==='move'?moveKeys():label(id);
  }
  const shortcuts={jump:'jump',interact:'interact',reset:'reset',air:'tour',backMap:'map',lock:'lock',tips:'help',cameraMode:'photo'};
  for(const [element,id] of Object.entries(shortcuts)){
   const target=$('#'+element);
   target.setAttribute('aria-keyshortcuts',shortcut(id));
   target.title=defaults[id][0]+' ('+label(id)+')';
  }
  canvas.setAttribute('aria-label','三维漫游画面。'+moveKeys()+' 移动，'+label('jump')+' 跳跃，'+label('interact')+' 互动，'+label('help')+' 游览说明。');
  canvas.setAttribute('aria-keyshortcuts',names.map(shortcut).join(' '));
  refresh();
 }
 function message(text,row){
  if(row)row.after(note);else box.querySelector('summary').after(note);
  status.textContent=text;note.hidden=false;cancel.hidden=!active;swap.hidden=!conflict;
 }
 function stop(){
  active=conflict=null;note.hidden=true;paint();
 }
 function save(row,summary){
  active=conflict=null;
  try{localStorage.setItem(key,JSON.stringify(keys));summary+=' · 已保存'}
  catch{summary+=' · 浏览器未开放本地存储，本页有效'}
  paint();message(summary,row);
 }
 function choose(el){
  if(active?.el===el){stop();return}
  conflict=null;
  active={id:el.dataset.bind,slot:+el.dataset.slot,el};
  paint();
  message('请按新键，Esc 取消。'+(active.slot?'退格可清除备用键。':''),el.parentElement);
  note.scrollIntoView({block:'nearest'});
 }
 for(const id of names){
  const row=document.createElement('div'),caption=document.createElement('span');
  caption.textContent=defaults[id][0];row.append(caption);
  for(let n=0;n<2;n++){
   const el=document.createElement('button');
   el.type='button';el.dataset.bind=id;el.dataset.slot=String(n);
   el.onclick=()=>choose(el);
   controls.push(el);row.append(el);
  }
  rows.append(row);
 }
 swap.onclick=()=>{
  if(!active||!conflict)return;
  const {id,slot,el}=active,owner=conflict.id,idx=conflict.slot;
  const from=keys[id][slot],to=keys[owner][idx];
  if(!from&&!idx)return;
  keys[id][slot]=to;keys[owner][idx]=from;
  save(el.parentElement,'已交换按键');
 };
 cancel.onclick=stop;
 $('#resetKeys').onclick=()=>{keys=original();save(null,'已恢复默认键位')};
 box.ontoggle=()=>{if(!box.open)stop()};
 guide.addEventListener('close',stop);
 guide.addEventListener('pointerdown',e=>{
  if(active&&!box.contains(e.target))stop();
 },true);
 paint();
 return (e,code)=>{
  if(!active||!guide.open||!box.open)return false;
  if(e.key==='Tab'){stop();return true}
  e.preventDefault();e.stopPropagation();
  if(e.repeat||e.isComposing)return true;
  if(code==='Escape'){stop();return true}
  const {id,slot,el}=active,row=el.parentElement;
  conflict=null;
  if(e.metaKey||e.ctrlKey||e.altKey||!valid(code)){
   if(slot&&(code==='Backspace'||code==='Delete')){
    keys[id][slot]='';save(row,'已清除备用键');
   }else message('请用字母、数字、方向键、空格或其他单键。',row);
   return true;
  }
  const owner=bound(code);
  if(owner){
   const idx=keys[owner].indexOf(code);
   if(id===owner&&idx===slot){stop();return true}
   if(!keys[id][slot]&&!idx){
    message(labels[code]+' 是「'+defaults[owner][0]+'」主键，请先修改该主键。',row);
   }else{
    conflict={id:owner,slot:idx};
    message(labels[code]+' 已用于「'+defaults[owner][0]+'」。交换或另按新键。',row);
   }
   note.scrollIntoView({block:'nearest'});
   return true;
  }
  keys[id][slot]=code;
  save(row,defaults[id][0]+' → '+labels[code]);
  return true;
 };
}
