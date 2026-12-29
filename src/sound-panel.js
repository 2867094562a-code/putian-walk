import {platformReferences} from './heritage-media.js';
// The existing toolbar slot opens this short, optional diagnostic.
// No controls are added to the narrow full-screen header.
const descriptions={
 running:['已启用','网页声音已就绪。可分别试听脚步和鼓声；如听不到，检查设备媒体音量、浏览器标签页静音和输出设备。'],
 waiting:['待开启','点击下方开启并试听，允许浏览器在你的操作后播放。'],
 opening:['正在开启','正在等待浏览器回应。'],
 blocked:['浏览器未开启','浏览器暂未让音效播放，点击重试；若仍失败，请用独立浏览器打开并检查网站声音设置。'],
 muted:['已静音','脚步和展项音效已关闭，刷新后会保留。'],
 paused:['页面已失焦','回到当前网页，再点击试听。'],
 unavailable:['此浏览器不支持','仍可游览和操作展项，建议用支持网页音效的浏览器试试。'],
};
export function createSoundPanel({audio,music,button,prepare,onClose}){
 const dialog=document.createElement('dialog');
 dialog.id='soundPanel';dialog.className='sound-panel';dialog.setAttribute('aria-labelledby','soundPanelTitle');
 dialog.innerHTML='<div class="sound-head"><strong id="soundPanelTitle">音效与试听</strong><button type="button" data-exit aria-label="关闭音效设置">关闭</button></div>'+
  '<p data-sound-status role="status" aria-live="polite"></p><p data-sound-details></p>'+
  '<div class="sound-buttons"><button type="button" data-sound-test>试听一声鼓</button><button type="button" data-sound-mute>静音</button></div>'+
  '<fieldset class="sound-music"><legend>背景音乐</legend><label><input type="checkbox" data-music-enabled> 播放背景音乐</label><label>音量 <input type="range" min="0" max="100" data-music-volume aria-label="背景音乐音量"> <output data-music-value></output></label><label>漫游配乐 <select data-scene-track aria-label="漫游配乐"></select></label><small>乘车、乘船时自动换成沿途配乐。</small><small data-music-info></small><small data-music-source hidden>实录单音采样：<a style="color:#f4ddb0" href="https://github.com/sfzinstruments/aliexpress-erhu" target="_blank" rel="noopener noreferrer">Karoryfer 二胡</a>、<a style="color:#f4ddb0" href="https://github.com/sgossner/VCSL" target="_blank" rel="noopener noreferrer">VCSL</a>（<a style="color:#f4ddb0" href="https://creativecommons.org/publicdomain/zero/1.0/" target="_blank" rel="noopener noreferrer">CC0</a>）。</small></fieldset>'+
  '<fieldset class="sound-music"><legend>脚步声</legend><label>音量 <input type="range" min="0" max="100" data-foot-volume aria-label="脚步声响度"> <output data-foot-value></output></label><button type="button" data-foot-test>试听四种地面</button></fieldset>'+
  '<fieldset data-heritage-library hidden><legend>十音八乐 · 听音台</legend><label>曲目 <select data-heritage-select></select></label><p data-heritage-credit></p><audio data-heritage-audio controls preload="none" hidden></audio></fieldset>'+
  '<fieldset data-heritage-opera hidden><legend>莆仙戏 · 戏台片段</legend><label>片段 <select data-opera-select></select></label><p data-opera-credit></p><video data-opera-player controls playsinline preload="none" hidden style="width:100%;max-height:42vh"></video></fieldset>'+
  '<fieldset data-heritage-references hidden><legend data-reference-label></legend><ul data-reference-list></ul></fieldset>';
 document.body.append(dialog);
 const $=q=>dialog.querySelector(q);
 let baseline=0,checking=false,last='';let ticks=0,opener=button;
 function setText(el,t){if(el.textContent!==t)el.textContent=t;}
 function sync(state=audio.status()){
  dialog.dataset.state=state;
  const [title,detail]=descriptions[state]??descriptions.waiting;
  const completed=checking&&audio.snapshot().cues.soundcheck>baseline;
  if(completed){checking=false;last='正在播放一声鼓。';}
  if(state==='blocked'||state==='muted'||state==='unavailable')last='';
  setText($('[data-sound-status]'),title);
  setText($('[data-sound-details]'),last||detail);
  const audition=$('[data-sound-test]');
  audition.disabled=state==='unavailable'||state==='opening';
  setText(audition,state==='running'?'试听一声鼓':state==='blocked'?'重试并试听':'开启并试听');
  const muted=$('[data-sound-mute]');
  muted.disabled=state==='unavailable';
  $('[data-foot-test]').disabled=audio.muted()||!audio.footVolume();
  muted.setAttribute('aria-pressed',String(audio.muted()));
  setText(muted,audio.muted()?'取消静音':'静音');
 }
 const enabled=$('[data-music-enabled]'),volume=$('[data-music-volume]');
 const tracks=$('[data-scene-track]');
 tracks.add(new Option('跟随景区',''));
 for(const {title,value} of music?.options??[])tracks.add(new Option(title,value));
 tracks.onchange=()=>{music?.pin(tracks.value);syncMusic()};
 const list=$('[data-heritage-library]'),opera=$('[data-heritage-opera]');
 const song=$('[data-heritage-select]'),clip=$('[data-opera-select]');
 const player=$('[data-heritage-audio]'),video=$('[data-opera-player]');
 let musicState=null;
 function resetMedia(el){el.pause();el.removeAttribute('src');el.hidden=true;el.load();}
 function options(el,entries,label,selected){
  el.replaceChildren(new Option(label,''),...entries.map(x=>new Option(x.title,x.id)));
  el.value=selected??'';
 }
 function credit(x){return x?[x.credit,x.license].filter(Boolean).join(' · '):'';}
 function selectMedia(el,entry){resetMedia(el);if(entry&&!audio.muted()&&musicState?.enabled){el.src=entry.media;el.volume=musicState.volume;el.hidden=false;}}
 song.onchange=()=>{const chosen=musicState?.juke.find(x=>x.id===song.value);music?.selectTrack(chosen?.id??null);setText($('[data-heritage-credit]'),credit(chosen));selectMedia(player,chosen);};
 clip.onchange=()=>{const chosen=musicState?.clips.find(x=>x.id===clip.value);setText($('[data-opera-credit]'),credit(chosen));selectMedia(video,chosen);};

 function syncMusic(){
  const state=music?.snapshot(); musicState=state;
  tracks.value=state?.pinned??'';tracks.disabled=!state?.enabled||!state.available;
  enabled.checked=!!state?.enabled;
  volume.value=Math.round((state?.volume??0)*100);
  $('[data-music-value]').value=volume.value+'%';
  $('[data-foot-volume]').value=Math.round(audio.footVolume()*100);
  $('[data-foot-value]').value=$('[data-foot-volume]').value+'%';
  enabled.disabled=!state?.available;
  volume.disabled=!state?.available||!state.enabled;
  $('[data-music-source]').hidden=!state?.available;
  const current=state?.activeTrack??state?.sceneTrack;
  setText($('[data-music-info]'),current?current.title+' · '+credit(current):'当前没有配乐。');
  list.hidden=state?.zone!=='library'||!state?.juke.length;
  opera.hidden=state?.zone!=='opera'||!state?.clips.length;
  options(song,list.hidden?[]:state.juke,'使用景区配乐',state?.selected);
  options(clip,opera.hidden?[]:state.clips,'选择片段',null);
  setText($('[data-heritage-credit]'),credit(state?.juke.find(x=>x.id===state?.selected)));
  setText($('[data-opera-credit]'),'');
  const refs=platformReferences[state?.zone]??[];
  $('[data-heritage-references]').hidden=!refs.length;
  setText($('[data-reference-label]'),state?.zone==='opera'?'莆仙戏 · 看原片':'十音八乐 · 听原演');
  const links=$('[data-reference-list]');
  links.replaceChildren(...refs.map(ref=>{
   const li=document.createElement('li'),a=document.createElement('a');
   a.href=ref.url;a.target='_blank';a.rel='noopener noreferrer';a.textContent=ref.title+' · '+ref.credit;
   a.style.color='#f4ddb0';li.append(a);return li;
  }));
 }
 enabled.onchange=()=>{music?.setEnabled(enabled.checked);music?.unlock();if(!enabled.checked){resetMedia(player);resetMedia(video);}syncMusic()};
 volume.oninput=()=>{$('[data-music-value]').value=volume.value+'%';const level=Number(volume.value)/100;music?.setVolume(level);player.volume=video.volume=level;music?.unlock()};
 $('[data-foot-volume]').oninput=e=>{
  audio.setFootVolume(Number(e.target.value)*.01);
  $('[data-foot-value]').value=e.target.value+'%';sync();
 };
 $('[data-foot-test]').onclick=()=>audio.testFeet();
 const exit=$('[data-exit]');
 exit.onclick=()=>dialog.close();
 dialog.addEventListener('close',()=>{resetMedia(player);resetMedia(video);clearInterval(ticks);checking=false;last='';opener.setAttribute('aria-expanded','false');onClose?.();});
 dialog.addEventListener('click',event=>{if(event.target===dialog)dialog.close();});
 function open(anchor=button){
  if(dialog.open)return;
  opener=anchor;prepare?.();last='';sync();syncMusic();dialog.showModal();opener.setAttribute('aria-expanded','true');
  clearInterval(ticks);ticks=setInterval(()=>sync(),125);
  exit.focus({preventScroll:true});
 }
 button.onclick=()=>open();
 button.setAttribute('aria-haspopup','dialog');button.setAttribute('aria-controls',dialog.id);button.setAttribute('aria-expanded','false');
 $('[data-sound-test]').onclick=event=>{
  if(!event.isTrusted)return;
  baseline=audio.snapshot().cues.soundcheck;checking=true;last='';
  if(!audio.test())checking=false;
  sync();
 };
 $('[data-sound-mute]').onclick=event=>{
  if(!event.isTrusted)return;
  checking=false;last='';
  if(audio.muted()){audio.setMuted(false);audio.unlock();}
  else {audio.setMuted(true);resetMedia(player);resetMedia(video);}
  sync();
 };
 return {open,isOpen:()=>dialog.open,sync};
}

